import http from "node:http";
import { URL } from "node:url";

const PORT = Number(process.env.PORT || 5000);
const YOLO_PORT = 5001;

const issues = [
  {
    id: "CIV-1001",
    type: "Pothole",
    description: "Large pothole on main road near market area causing traffic hazard.",
    location: "MG Road, Sector 14",
    lat: 28.4595,
    lng: 77.0266,
    date: "2026-02-15",
    status: "Reported",
    assignedTo: null,
    image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400&q=80",
  },
  {
    id: "CIV-1002",
    type: "Garbage",
    description: "Overflowing garbage bins at community park entrance.",
    location: "Central Park, Block C",
    lat: 28.4615,
    lng: 77.0286,
    date: "2026-02-18",
    status: "In Progress",
    assignedTo: "BBMP",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&q=80",
  },
  {
    id: "CIV-1003",
    type: "Water Leak",
    description: "Burst water pipe flooding the residential street for 3 days.",
    location: "Lakeview Colony, Street 7",
    lat: 28.4575,
    lng: 77.0246,
    date: "2026-02-20",
    status: "Assigned",
    assignedTo: "BWSSB",
    image: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=400&q=80",
  },
  {
    id: "CIV-1004",
    type: "Streetlight Damage",
    description: "Multiple streetlights not working on highway service road.",
    location: "NH-48 Service Road",
    lat: 28.4635,
    lng: 77.0306,
    date: "2026-02-22",
    status: "Resolved",
    assignedTo: "BESOM",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&q=80",
  },
  {
    id: "CIV-1005",
    type: "Pothole",
    description: "Deep pothole near school zone, risky for children.",
    location: "Green Valley School Road",
    lat: 28.4555,
    lng: 77.0226,
    date: "2026-02-25",
    status: "In Progress",
    assignedTo: "BBMP",
    image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400&q=80",
  },
  {
    id: "CIV-1006",
    type: "Garbage",
    description: "Construction waste dumped illegally on vacant plot.",
    location: "Industrial Area Phase 2",
    lat: 28.465,
    lng: 77.033,
    date: "2026-02-28",
    status: "Reported",
    assignedTo: null,
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=400&q=80",
  },
];

const notifications = [
  { id: 1, message: 'Complaint #CIV-1002 has been marked as "In Progress"', time: "2 hours ago", read: false },
  { id: 2, message: 'Complaint #CIV-1004 has been "Resolved"', time: "1 day ago", read: false },
  { id: 3, message: "New complaint #CIV-1006 has been registered successfully", time: "3 days ago", read: true },
];

let nextId = 1007;

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

function parseMultipartField(rawText, fieldName) {
  const regex = new RegExp(`name="${fieldName}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`);
  const match = rawText.match(regex);
  return match ? match[1].trim() : "";
}

function addNotification(message) {
  notifications.unshift({
    id: Date.now(),
    message,
    time: new Date().toISOString(),
    read: false,
  });
  if (notifications.length > 50) notifications.pop();
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
    });
    return res.end();
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const pathname = url.pathname;

  if (req.method === "GET" && pathname === "/api/notifications") {
    return sendJson(res, 200, notifications);
  }

  if (req.method === "GET" && pathname === "/api/issues") {
    const role = url.searchParams.get("role");
    const filtered = role ? issues.filter((i) => i.assignedTo === role) : issues;
    return sendJson(res, 200, filtered);
  }

  if (req.method === "GET" && pathname.startsWith("/api/issues/")) {
    const id = pathname.slice("/api/issues/".length);
    const issue = issues.find((i) => i.id.toLowerCase() === id.toLowerCase());
    if (!issue) return sendJson(res, 404, { error: "Issue not found" });
    return sendJson(res, 200, issue);
  }

  if (req.method === "POST" && pathname === "/api/issues") {
    const buf = await readBody(req);
    const contentType = req.headers["content-type"] || "";
    let type = "Other";
    let description = "Demo civic issue";
    let location = "Demo City Center";

    if (contentType.includes("multipart/form-data")) {
      const text = buf.toString("utf8");
      type = parseMultipartField(text, "type") || type;
      description = parseMultipartField(text, "description") || description;
      location = parseMultipartField(text, "location") || location;
    } else {
      try {
        const body = JSON.parse(buf.toString("utf8") || "{}");
        type = body.type || type;
        description = body.description || description;
        location = body.location || location;
      } catch {
        // Keep demo defaults
      }
    }

    const created = {
      id: `CIV-${nextId++}`,
      type,
      description,
      location,
      lat: 28.4595 + (Math.random() - 0.5) * 0.01,
      lng: 77.0266 + (Math.random() - 0.5) * 0.01,
      date: new Date().toISOString().split("T")[0],
      status: "Reported",
      assignedTo: null,
      image: "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=400&q=80",
    };
    issues.unshift(created);
    addNotification(`New complaint #${created.id} has been registered successfully`);
    return sendJson(res, 201, created);
  }

  const statusMatch = pathname.match(/^\/api\/issues\/([^/]+)\/status$/);
  if (req.method === "PATCH" && statusMatch) {
    const issue = issues.find((i) => i.id === statusMatch[1]);
    if (!issue) return sendJson(res, 404, { error: "Issue not found" });
    const buf = await readBody(req);
    const contentType = req.headers["content-type"] || "";
    let status = issue.status;
    if (contentType.includes("multipart/form-data")) {
      status = parseMultipartField(buf.toString("utf8"), "status") || status;
    } else {
      try {
        status = JSON.parse(buf.toString("utf8") || "{}").status || status;
      } catch {
        // Ignore parse error
      }
    }
    issue.status = status;
    addNotification(`Complaint #${issue.id} status updated to "${status}"`);
    return sendJson(res, 200, issue);
  }

  const assignMatch = pathname.match(/^\/api\/issues\/([^/]+)\/assign$/);
  if (req.method === "PATCH" && assignMatch) {
    const issue = issues.find((i) => i.id === assignMatch[1]);
    if (!issue) return sendJson(res, 404, { error: "Issue not found" });
    const buf = await readBody(req);
    let role = "BBMP";
    try {
      role = JSON.parse(buf.toString("utf8") || "{}").role || role;
    } catch {
      // Ignore parse error
    }
    issue.assignedTo = role;
    issue.status = "Assigned";
    addNotification(`Complaint #${issue.id} assigned to ${role}`);
    return sendJson(res, 200, issue);
  }

  if (req.method === "POST" && (pathname === "/api/auth/login" || pathname === "/api/auth/signup")) {
    const buf = await readBody(req);
    let body = {};
    try {
      body = JSON.parse(buf.toString("utf8") || "{}");
    } catch {
      // Ignore parse error
    }
    const email = body.email || "demo@civictrack.ai";
    const inferredRole = email.toLowerCase().includes("admin") ? "ADMIN" : "USER";
    const role = body.role || inferredRole;
    return sendJson(res, pathname.endsWith("signup") ? 201 : 200, {
      user: {
        id: "demo-user-1",
        name: body.name || "Demo User",
        email,
        role,
      },
      token: "demo-jwt-token",
    });
  }

  if (req.method === "POST" && pathname === "/api/yolo/classify") {
    const buf = await readBody(req);
    try {
      const upstream = await fetch(`http://127.0.0.1:${YOLO_PORT}/classify`, {
        method: "POST",
        headers: { "Content-Type": req.headers["content-type"] || "application/octet-stream" },
        body: buf,
      });
      if (upstream.ok) {
        return sendJson(res, 200, await upstream.json());
      }
    } catch {
      // Fallback when YOLO service is unavailable in demo mode
    }
    const text = buf.toString("utf8").toLowerCase();
    let issueType = "Pothole";
    if (text.includes("garbage") || text.includes("trash") || text.includes("waste")) issueType = "Garbage";
    else if (text.includes("water") || text.includes("leak")) issueType = "Water Leak";
    else if (text.includes("light") || text.includes("lamp")) issueType = "Streetlight Damage";
    return sendJson(res, 200, {
      issue_type: issueType,
      confidence: 0.85,
      reason: "Demo fallback classifier",
    });
  }

  return sendJson(res, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Demo API server running on http://localhost:${PORT} (in-memory mode, ${issues.length} seeded issues)`);
});
