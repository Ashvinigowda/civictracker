# CivicTrack AI Documentation

Welcome to the **CivicTrack AI** documentation hub. This directory contains architectural references, API specifications, setup instructions, and contributor guidelines designed for reviewers, maintainers, and new contributors.

---

## Documentation Index

| Document | Audience | Description |
| :--- | :--- | :--- |
| [**System Architecture**](./ARCHITECTURE.md) | Reviewers & Engineers | End-to-end 3-service architecture, issue lifecycle state machine, AI classification flow, RBAC model, and MongoDB ER diagram |
| [**API Reference**](./API_REFERENCE.md) | Backend & Frontend Devs | Complete REST API specification for Auth, Issues, Notifications, Rate Limiting, and the YOLOv8 AI proxy |
| [**Frontend Guide**](./FRONTEND_GUIDE.md) | Frontend Devs & Reviewers | React/Vite app structure, route protection, state management, i18n, SEO/Open Graph setup, and unit testing |
| [**Backend & Full-Stack Setup**](./BACKEND_SETUP.md) | New Contributors | Local MongoDB / Atlas setup, Python YOLO service setup, and multi-terminal startup instructions |
| [**Deployment Guide**](./DEPLOYMENT.md) | DevOps & Reviewers | Multi-service `Dockerfile`, startup scripts (`start-all.sh` / `start-all.bat`), environment variables, and production SEO checklist |
| [**Changelog**](./CHANGELOG.md) | Everyone | Release history and `v1.0.0` summary |
| [**Contributing Guide**](../CONTRIBUTING.md) | Contributors | Branching, commit conventions, verification checks (`vitest`, `tsc`, `eslint`, `vite build`), and PR checklist |
| [**Code of Conduct**](../CODE_OF_CONDUCT.md) | Community & Maintainers | Contributor Covenant v2.1 standards and enforcement guidelines |
| [**Security Policy**](../SECURITY.md) | Security & Maintainers | Supported versions (`1.0.x`), private vulnerability reporting, and built-in security controls |

---

## High-Level Ecosystem Overview

```mermaid
flowchart LR
    Citizen["Citizen / Municipal Staff (Browser)"] -->|"Port 8080 (Dev) / 8081 (Docker)"| Frontend["React + Vite SPA (src/)"]
    Frontend -->|"/api/* proxy"| Backend["Express.js API Server (server/index.js :5000)"]
    Backend -->|"Mongoose ODM"| DB[("MongoDB (Issues & Users)")]
    Backend -->|"Static /uploads"| Uploads["Uploaded Evidence & Resolution Photos"]
    Backend -->|"/api/yolo/* proxy"| YOLO["Flask + YOLOv8 AI Service (yolo-service/app.py :5001)"]
```

---

## Quick Verification Commands

Before reviewing or submitting changes, the frontend test suite, typecheck, and production build can be verified from the repository root:

```bash
pnpm test
pnpm exec tsc --noEmit
pnpm run build
```
