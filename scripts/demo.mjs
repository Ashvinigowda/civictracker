import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";

const ROOT_DIR = process.cwd();
const FRONTEND_URL = "http://localhost:8080";
const shouldOpenBrowser = !process.argv.includes("--no-open");
const isWin = process.platform === "win32";

function resolvePythonCommand() {
  const candidates = isWin
    ? [
        path.join(ROOT_DIR, "yolo-service", "venv", "Scripts", "python.exe"),
        path.join(ROOT_DIR, "yolo-service", ".venv", "Scripts", "python.exe"),
        "python",
      ]
    : [
        path.join(ROOT_DIR, "yolo-service", "venv", "bin", "python"),
        path.join(ROOT_DIR, "yolo-service", ".venv", "bin", "python"),
        "python3",
        "python",
      ];

  for (const cmd of candidates) {
    if (path.isAbsolute(cmd) && !fs.existsSync(cmd)) continue;
    const probe = spawnSync(cmd, ["--version"], { stdio: "ignore" });
    if (probe.status === 0) return cmd;
  }
  return null;
}

function hasYoloDeps(pythonCmd) {
  if (!pythonCmd) return false;
  const check = spawnSync(pythonCmd, ["-c", "import flask, flask_cors"], { stdio: "ignore" });
  return check.status === 0;
}

function hasConfiguredMongoUri() {
  const envPath = path.join(ROOT_DIR, "server", ".env");
  if (!fs.existsSync(envPath)) return false;
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^\s*MONGO_URI\s*=\s*(.+)\s*$/m);
  if (!match) return false;
  const val = match[1].trim().replace(/^["']|["']$/g, "");
  return val.length > 0 && !val.includes("<name>:<key>");
}

const children = [];
let shuttingDown = false;

function prefixStream(stream, label, target) {
  let buffer = "";
  stream.on("data", (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.length > 0) {
        target.write(`[${label}] ${line}\n`);
      }
    }
  });
  stream.on("end", () => {
    if (buffer.length > 0) {
      target.write(`[${label}] ${buffer}\n`);
    }
  });
}

function killTree(child) {
  if (!child || child.exitCode !== null || child.killed) return;
  if (isWin && child.pid) {
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("\n[demo] Stopping all CivicTrack AI services...");
  for (const child of children) {
    killTree(child);
  }
  setTimeout(() => process.exit(exitCode), 300);
}

function openBrowser(url) {
  if (isWin) {
    spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore" }).unref();
  } else if (process.platform === "darwin") {
    spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
  } else {
    spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
  }
}

function waitForFrontend(url, timeoutMs = 30000) {
  const startedAt = Date.now();
  return new Promise((resolve) => {
    const check = () => {
      if (shuttingDown) return resolve(false);
      const req = http.get(url, (res) => {
        res.resume();
        resolve(true);
      });
      req.on("error", () => {
        if (Date.now() - startedAt >= timeoutMs) {
          resolve(false);
        } else {
          setTimeout(check, 500);
        }
      });
      req.setTimeout(1000, () => req.destroy());
    };
    check();
  });
}

function startService(name, command, args, cwd) {
  const child = spawn(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
  });

  prefixStream(child.stdout, name, process.stdout);
  prefixStream(child.stderr, name, process.stderr);

  child.on("error", (err) => {
    console.error(`[${name}] Failed to start: ${err.message}`);
  });

  child.on("exit", (code) => {
    if (!shuttingDown) {
      console.log(`[${name}] exited with code ${code ?? 0}`);
    }
  });

  children.push(child);
}

async function main() {
  const pythonCmd = resolvePythonCommand();
  const yoloReady = hasYoloDeps(pythonCmd);
  const mongoConfigured = hasConfiguredMongoUri();

  console.log("[demo] Starting CivicTrack AI...");

  if (yoloReady) {
    startService("yolo", pythonCmd, ["app.py"], path.join(ROOT_DIR, "yolo-service"));
  } else {
    console.log(
      '[demo] Python YOLO deps (flask_cors) not installed — skipping :5001 (demo classifier fallback active; run "make install" for full YOLOv8).'
    );
  }

  if (mongoConfigured) {
    startService("backend", process.execPath, ["index.js"], path.join(ROOT_DIR, "server"));
  } else {
    console.log(
      "[demo] No server/.env MONGO_URI found — starting in-memory Demo API on :5000 with seeded issues (CIV-1001..CIV-1006)."
    );
    startService(
      "backend",
      process.execPath,
      [path.join(ROOT_DIR, "scripts", "demo-backend.mjs")],
      ROOT_DIR
    );
  }

  const viteBin = path.join(ROOT_DIR, "node_modules", "vite", "bin", "vite.js");
  startService("frontend", process.execPath, [viteBin], ROOT_DIR);

  console.log("[demo] Press Ctrl+C to stop all services.\n");

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));

  const ready = await waitForFrontend(FRONTEND_URL);
  if (ready && !shuttingDown) {
    console.log(`\n[demo] Frontend ready at ${FRONTEND_URL}`);
    if (shouldOpenBrowser) {
      console.log(`[demo] Opening ${FRONTEND_URL} in your browser...`);
      openBrowser(FRONTEND_URL);
    }
  } else if (!shuttingDown) {
    console.log(`\n[demo] Timed out waiting for ${FRONTEND_URL}. Check logs above.`);
  }
}

main();
