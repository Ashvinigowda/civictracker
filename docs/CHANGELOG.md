# Changelog

All notable changes to **CivicTrack AI** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-12-10

### Added
- **Frontend Application (`src/`):** React 18 + TypeScript + Vite SPA with citizen reporting (`/report`), complaint tracking (`/track`), live Leaflet public map (`/map`), authentication (`/login`, `/signup`), admin dashboard (`/admin`), department member dashboard (`/member`), and English/Hindi/Kannada (`i18next`) support.
- **Backend API (`server/`):** Express 5 REST API with MongoDB/Mongoose (`Issue`, `User`), JWT authentication, RBAC (`ADMIN`, department roles), `multer` image uploads, `express-rate-limit` protections, and in-memory notifications.
- **AI Service (`yolo-service/`):** Flask microservice using YOLOv8n (`yolov8n.pt`) for image classification with keyword-scoring text fallback.
- **SEO & Social Previews:** Full Open Graph (`og:image` using `dashboard.png`) and Twitter Card metadata, JSON-LD structured data, dynamic per-endpoint `<SEO />` component, `public/sitemap.xml`, and `public/robots.txt`.
- **Unit Testing (`test/` & `src/test/`):** 35 Vitest + React Testing Library unit tests covering utilities, API client, auth context, UI components, SEO tags, and all routes.
- **Documentation & Governance:** `docs/` architecture, API reference, frontend, backend setup, and deployment guides with Mermaid diagrams, plus root `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md`.
