# System Architecture

CivicTrack AI is structured as a three-tier, multi-service web application separating the React single-page frontend, the Node.js/Express API gateway and persistence layer, and the Python/Flask YOLOv8 AI inference service.

---

## 1. Service Topology

```mermaid
flowchart TB
    User["Citizen / Admin / Department Staff"]

    subgraph Client["Frontend SPA (Vite + React 18 + TypeScript)"]
        Pages["Pages: /, /report, /track, /map, /login, /signup, /admin, /member"]
        AuthCtx["AuthContext (JWT + localStorage)"]
        ApiClient["src/lib/api.ts (authFetch + TanStack Query)"]
    end

    subgraph Gateway["Backend API (Express 5 — server/index.js :5000)"]
        RateLimit["express-rate-limit (authLimiter, readLimiter, writeLimiter)"]
        AuthMW["JWT Middleware (authenticate, authorize)"]
        Multer["Multer Disk Storage (server/uploads/)"]
        YoloProxy["http-proxy-middleware (/api/yolo -> :5001)"]
        Notif["In-Memory Notification Store (max 50)"]
    end

    subgraph AI["AI Vision & Text Service (Flask — yolo-service/app.py :5001)"]
        YoloModel["YOLOv8n (ultralytics yolov8n.pt)"]
        TextNLP["Keyword Scoring Fallback (analyze_description)"]
    end

    DB[("MongoDB via Mongoose (Issue, User)")]

    User --> Pages
    Pages --> AuthCtx
    Pages --> ApiClient
    ApiClient -->|"HTTP /api/* (Vite dev proxy on :8080)"| RateLimit
    RateLimit --> AuthMW
    AuthMW --> Multer
    Multer --> DB
    RateLimit --> Notif
    RateLimit --> YoloProxy
    YoloProxy -->|"Strips /api/yolo prefix"| YoloModel
    YoloModel -->|"Fallback if no COCO match"| TextNLP
```

---

## 2. Issue Lifecycle State Machine

Every civic complaint progresses through a four-stage lifecycle persisted on the `Issue` model (`status` field in `server/models/Issue.js`):

```mermaid
stateDiagram-v2
    [*] --> Reported : Citizen submits POST /api/issues
    Reported --> Assigned : Admin assigns department via PATCH /api/issues/:id/assign
    Assigned --> InProgress : Department or Admin updates status via PATCH /api/issues/:id/status
    InProgress --> Resolved : Department or Admin marks Resolved (optional resolutionImage)
    Assigned --> Resolved : Direct resolution via PATCH /api/issues/:id/status
    Resolved --> [*]

    note right of InProgress
        Stored in DB as "In Progress"
    end note
```

---

## 3. Issue Reporting & AI Classification Sequence

When a user selects an image on `/report` (`src/pages/ReportIssue.tsx`), the frontend immediately requests AI vision classification before the user submits the final complaint form:

```mermaid
sequenceDiagram
    actor Citizen
    participant UI as ReportIssue.tsx
    participant Vite as Vite / Express Proxy (/api/yolo)
    participant Flask as YOLO Service (:5001 /classify)
    participant Express as Express API (:5000 /api/issues)
    participant Mongo as MongoDB

    Citizen->>UI: Uploads issue photo
    UI->>Vite: POST /api/yolo/classify (FormData image)
    Vite->>Flask: POST /classify (writeLimiter applied)
    Flask->>Flask: Run YOLOv8n inference & map COCO labels
    alt Civic class matched
        Flask-->>UI: { issue_type, confidence: 0.85, reason }
        UI->>UI: Pre-fill Category & confidence badge
    else No COCO match
        Flask-->>UI: Fallback text/Other result
    end

    Citizen->>UI: Fills location & description, clicks Submit
    UI->>Express: POST /api/issues (FormData + autoClassify=true)
    Express->>Express: Multer saves file to server/uploads/
    Express->>Mongo: Issue.save() (status: "Reported")
    Express->>Express: addNotification("New complaint #<id>...")
    Express-->>UI: 201 Created (transformed Issue with id)
```

---

## 4. Authentication & Role-Based Access Control (RBAC)

Authentication uses JWTs (`jsonwebtoken`, 7-day expiry) signed by `JWT_SECRET`, paired with bcrypt-hashed passwords (`server/models/User.js`) and client-side route guards (`ProtectedRoute` in `src/App.tsx`).

```mermaid
flowchart LR
    Login["POST /api/auth/login or /signup"] -->|"Returns { user, token }"| Store["AuthContext saves to localStorage('auth')"]
    Store --> RoleCheck{"user.role"}
    RoleCheck -->|"ADMIN"| AdminRoute["/admin (AdminDashboard)"]
    RoleCheck -->|"BBMP / BWSSB / BESOM"| MemberRoute["/member (MemberDashboard)"]
    RoleCheck -->|"USER"| HomeRoute["/ (Public Home)"]

    AdminRoute -->|"Can call"| AssignAPI["PATCH /api/issues/:id/assign"]
    AdminRoute -->|"Can call"| StatusAPI["PATCH /api/issues/:id/status"]
    MemberRoute -->|"If issue.assignedTo === user.role"| StatusAPI
```

> **Note on Department Roles:** `server/models/User.js` and `server/models/Issue.js` store department roles `BBMP`, `BWSSB`, `BESOM`, `ADMIN`, and `USER`, while `server/index.js` `VALID_ROLES` validates `['ADMIN', 'PWD', 'SANITATION', 'WATER', 'ELECTRICITY']` for `GET /api/issues?role=...`, and `src/App.tsx` `ProtectedRoute` allows `['BBMP', 'BWSSB', 'BESOM', 'PWD', 'SANITATION', 'WATER', 'ELECTRICITY']` on `/member`.

---

## 5. Data Model (MongoDB)

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hashed"
        string role "BBMP | BWSSB | BESOM | ADMIN | USER"
        date createdAt
        date updatedAt
    }

    ISSUE {
        ObjectId _id PK
        string type "Pothole | Garbage | Water Leak | Streetlight Damage | Other"
        string description
        string location
        number lat
        number lng
        date date
        string status "Reported | Assigned | In Progress | Resolved"
        string assignedTo "BBMP | BWSSB | BESOM | ADMIN | USER | null"
        string image "Uploaded evidence URL"
        string resolutionImage "Uploaded resolution proof URL"
        date createdAt
        date updatedAt
    }
```
