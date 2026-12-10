# Deployment Guide

CivicTrack AI can be run locally across three terminals (see [Backend Setup](./BACKEND_SETUP.md)) or packaged as a single multi-service container using the root `Dockerfile`.

---

## 1. Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `MONGO_URI` | Yes | — | MongoDB connection string (local or MongoDB Atlas) |
| `PORT` | No | `5000` | Port for the Express backend |
| `JWT_SECRET` | Yes (prod) | `'secretkey'` (dev fallback) | Secret used to sign 7-day JWT auth tokens |

---

## 2. Docker Container Architecture

The `Dockerfile` builds and runs all three services in a single `node:20-bookworm` container:

```mermaid
flowchart TB
    Container["Docker Container (node:20-bookworm)"]
    Container -->|"Port 5001"| Py["YOLO Flask Service (/opt/venv/bin + yolo-service/app.py)"]
    Container -->|"Port 5000"| Node["Express Backend (server/index.js)"]
    Container -->|"Port 8081"| Preview["Vite Production Preview (pnpm run preview --host 0.0.0.0 --port 8081)"]
```

### Build and Run with Docker

```bash
docker build -t civictrack-ai .
docker run -p 8081:8081 -p 5000:5000 -p 5001:5001 --env-file server/.env civictrack-ai
```

> **Note:** In production behind a reverse proxy (e.g., Nginx, Caddy, or a cloud load balancer), route `/api/*` and `/uploads/*` to port `5000` and all frontend traffic to the built static `dist/` bundle (or port `8081`).

---

## 3. Production SEO Checklist

Before deploying to your production domain:

1. Replace `https://civictrack.ai` in:
   - `index.html` (`rel="canonical"` and `og:url`)
   - `public/sitemap.xml` (`<loc>` entries)
   - `public/robots.txt` (`Sitemap:` URL)
2. Verify `/dashboard.png`, `/favicon.png`, `/sitemap.xml`, and `/robots.txt` are reachable at the root of your deployed domain.
3. Run `pnpm run build` and verify all files appear in `dist/`.
