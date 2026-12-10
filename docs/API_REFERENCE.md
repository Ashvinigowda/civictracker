# API Reference

All API requests from the frontend go through `/api/*`, which Vite proxies to `http://localhost:5000` during development (`vite.config.ts`). Protected endpoints expect an `Authorization: Bearer <token>` header.

---

## Rate Limiting

Defined in `server/index.js` using `express-rate-limit` (15-minute sliding window):

| Limiter | Max Requests / 15 min | Applied To |
| :--- | :--- | :--- |
| `authLimiter` | `10` | `/api/auth/signup`, `/api/auth/login` |
| `readLimiter` | `100` | `GET /api/issues`, `GET /api/issues/:id` |
| `writeLimiter` | `30` | `POST /api/issues`, `PATCH /api/issues/:id/status`, `PATCH /api/issues/:id/assign`, `/api/yolo/*`, `/api/classify-text`, `/api/test-classify` |

---

## Authentication Endpoints

### `POST /api/auth/signup`
Registers a new user, hashes the password with `bcrypt`, and returns a 7-day JWT.

- **Auth:** Public (`authLimiter`)
- **Request Body (`application/json`):**
  ```json
  {
    "name": "Citizen Name",
    "email": "citizen@example.com",
    "password": "securePassword123",
    "role": "USER"
  }
  ```
- **Allowed Roles:** `USER` (default), `ADMIN`, `BBMP`, `BWSSB`, `BESOM`
- **Response (`201 Created`):**
  ```json
  {
    "user": { "id": "...", "name": "Citizen Name", "email": "citizen@example.com", "role": "USER" },
    "token": "<jwt>"
  }
  ```
- **Errors:** `400` on invalid email/input or duplicate email.

### `POST /api/auth/login`
Authenticates an existing user and issues a JWT.

- **Auth:** Public (`authLimiter`)
- **Request Body (`application/json`):**
  ```json
  {
    "email": "citizen@example.com",
    "password": "securePassword123"
  }
  ```
- **Response (`200 OK`):** `{ "user": { ... }, "token": "<jwt>" }`
- **Errors:** `400` on invalid credentials.

---

## Issues Endpoints

### `GET /api/issues`
Returns all issues sorted by `createdAt` descending.

- **Auth:** Public (`readLimiter`)
- **Query Parameters:**
  - `role` (optional): filters by `assignedTo`. Validated against `VALID_ROLES` (`ADMIN`, `PWD`, `SANITATION`, `WATER`, `ELECTRICITY`).
- **Response (`200 OK`):** Array of transformed issues:
  ```json
  [
    {
      "id": "660f...",
      "type": "Pothole",
      "description": "Large pothole near junction",
      "location": "MG Road",
      "lat": 28.4595,
      "lng": 77.0266,
      "date": "2026-02-15",
      "status": "Reported",
      "assignedTo": null,
      "image": "http://localhost:5000/uploads/...",
      "resolutionImage": null
    }
  ]
  ```

### `GET /api/issues/:id`
Fetches a single issue by MongoDB ObjectId.

- **Auth:** Public (`readLimiter`)
- **Response:** `200 OK` with issue object, or `404 Not Found`.

### `POST /api/issues`
Creates a new civic issue report (supports optional multipart photo upload).

- **Auth:** Public (`writeLimiter`, `multer` stores image in `server/uploads/`)
- **Request Body (`multipart/form-data`):**
  - `type` (required): `Pothole` | `Garbage` | `Water Leak` | `Streetlight Damage` | `Other`
  - `description` (required): string
  - `location` (required): string
  - `lat`, `lng` (optional): numeric coordinates
  - `image` (optional): file upload
- **Response (`201 Created`):** Transformed issue object. Also appends an entry to the in-memory notification list.

### `PATCH /api/issues/:id/status`
Updates an issue's status and optionally attaches a resolution proof photo.

- **Auth:** Required (`Bearer <token>`). Allowed only if `req.user.role === 'ADMIN'` or `issue.assignedTo === req.user.role`.
- **Request Body:**
  - Either `application/json`: `{ "status": "In Progress" }`
  - Or `multipart/form-data` with `status` and optional `image` (saved as `resolutionImage`).
- **Response:** `200 OK` with updated issue, `401` if unauthenticated, `403` if forbidden, `404` if not found.

### `PATCH /api/issues/:id/assign`
Assigns an issue to a municipal department and sets `status` to `"Assigned"`.

- **Auth:** Required (`ADMIN` role only via `authorize('ADMIN')`).
- **Request Body (`application/json`):** `{ "role": "BBMP" }`
- **Response:** `200 OK` with updated issue.

---

## Notifications Endpoint

### `GET /api/notifications`
Returns up to 50 most recent in-memory notifications generated when issues are created, assigned, or updated.

- **Response (`200 OK`):**
  ```json
  [
    {
      "id": 1733800000000,
      "message": "New complaint #660f... has been registered successfully",
      "time": "2026-12-10T06:00:00.000Z",
      "read": false
    }
  ]
  ```

---

## AI Classification Endpoints (YOLO Service)

Express proxies `/api/yolo/*` to the Flask service at `http://localhost:5001/*` (stripping `/api/yolo`).

### `GET /api/yolo/health` (or `GET http://localhost:5001/health`)
Returns `{ "status": "AI service is running with YOLO support" }`.

### `POST /api/yolo/classify` (or `POST http://localhost:5001/classify`)
Runs YOLOv8n object detection on an uploaded `image` file and maps detected COCO classes to civic issue categories, falling back to keyword analysis (`analyze_description`) if a `description` is provided.

| Detected COCO Classes (`yolo-service/app.py`) | Mapped Civic Category |
| :--- | :--- |
| `bottle`, `cup`, `bowl`, `fork`, `spoon`, `knife`, `apple`, `orange`, `sandwich`, `pizza`, `donut`, `cake` | `Garbage` |
| `stop sign`, `traffic light` | `Streetlight Damage` |
| `fire hydrant`, `sink`, `toilet` | `Water Leak` |
| Keyword match (`pothole`, `garbage`, `water`, `streetlight`, etc.) | Matching category (`0.60`–`0.95` confidence) |
| No match | `Other` (`0.50` confidence) |
