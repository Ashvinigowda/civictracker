import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import process from "node:process";

const ROOT_DIR = process.cwd();
const FRONTEND_URL = "http://localhost:8080";
const shouldOpenBrowser = !process.argv.includes("--no-open");
const isWin = process.platform === "win32";

const services = [
  {
    name: "yolo",
    command: isWin ? "python" : "python3",
    args: ["app.py"],
    cwd: path.join(ROOT_DIR, "yolo-service"),
  },
  {
    name: "backend",
    command: "node",
    args: ["index.js"],
    cwd: path.join(ROOT_DIR, "server"),
  },
  {
    name: "frontend",
    command: isWin ? "pnpm.cmd" : "pnpm",
    args: ["run", "dev"],
    cwd: ROOT_DIR,
    shell: isWin,
  },
];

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

async function main() {
  const envPath = path.join(ROOT_DIR, "server", ".env");
  if (!fs.existsSync(envPath)) {
    console.warn(
      "[demo] Warning: server/.env not found. Copy server/.env.example to server/.env and set MONGO_URI for database persistence."
    );
  }

  console.log("[demo] Starting CivicTrack AI (YOLO :5001, Backend :5000, Frontend :8080)...");
  console.log("[demo] Press Ctrl+C to stop all services.\n");

  for (const svc of services) {
    const child = spawn(svc.command, svc.args, {
      cwd: svc.cwd,
      stdio: ["ignore", "pipe", "pipe"],
      shell: Boolean(svc.shell),
    });

    prefixStream(child.stdout, svc.name, process.stdout);
    prefixStream(child.stderr, svc.name, process.stderr);

    child.on("error", (err) => {
      console.error(`[${svc.name}] Failed to start: ${err.message}`);
    });

    child.on("exit", (code) => {
      if (!shuttingDown) {
        console.log(`[${svc.name}] exited with code ${code ?? 0}`);
      }
    });

    children.push(child);
  }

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
