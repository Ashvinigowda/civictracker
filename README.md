# CivicTrack AI

[![Version](https://img.shields.io/badge/Version-1.0.0-blue.svg)](./docs/CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENCE)
![React](https://img.shields.io/badge/react-%2320232a.svg?logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?logo=tailwind-css&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?logo=shadcnui&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?logo=react-router&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?logo=zod&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-%23404d59.svg?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?logo=mongodb&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-%23000.svg?logo=flask&logoColor=white)
> **Empowering citizens to report, track, and resolve civic issues — transparently.**

CivicTrack AI is a modern civic engagement platform that bridges the gap between citizens and local authorities. Citizens can report infrastructure issues with photos, track their complaints in real time, and view all reported issues on a public map — all powered by an AI-assisted categorization pipeline.

---

## System Preview

| Admin Dashboard | Public Issues Map |
| :---: | :---: |
| ![Admin Dashboard](public/dashboard.png) | ![Public Issues Map](public/public-issue-map.png) |

| Report an Issue | Track Complaint |
| :---: | :---: |
| ![Report Issue](public/report-issue.png) | ![Track Complaint](public/track-complaint.png) |

---

## Features

| Feature | Description |
|---|---|
| **Report Issues** | Submit civic complaints (potholes, garbage, water leaks, streetlight damage) with photo upload and location |
| **Track Complaints** | Look up any complaint by its unique ID and see its current resolution status |
| **Public Issues Map** | Visualize all reported issues on an interactive map with color-coded status markers |
| **AI Categorization** | Uploaded photos are analyzed and auto-categorized by issue type |
| **Admin Dashboard** | Municipal staff can view all complaints, update statuses, and manage notifications |
| **Live Statistics** | Platform-wide stats (Total Reported, Resolved, In Progress, Pending) updated in real time |

---

## Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | **Home** | Landing page with hero section, how-it-works steps, and platform statistics |
| `/report` | **Report Issue** | Form to submit a new civic complaint with photo, type, description, and location |
| `/track` | **Track Complaint** | Search by complaint ID (e.g. `CIV-1001`) to view its status and details |
| `/map` | **Issues Map** | Public map showing all complaints as interactive, color-coded markers |
| `/admin` | **Admin Dashboard** | Protected panel for updating complaint statuses and viewing notifications |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Routing** | [React Router v6](https://reactrouter.com/) |
| **UI Components** | [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) |
| **Styling** | [Tailwind CSS v3](https://tailwindcss.com/) |
| **Data Fetching** | [TanStack Query v5](https://tanstack.com/query) |
| **Forms** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) |
| **Charts** | [Recharts](https://recharts.org/) |
| **Icons** | [Lucide React](https://lucide.dev/) |
| **Theming** | [next-themes](https://github.com/pacocoursey/next-themes) |
| **Testing** | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [pnpm](https://pnpm.io/) (`corepack enable` or see the [pnpm installation guide](https://pnpm.io/installation))
- [Python](https://www.python.org/) 3.10+ (for `yolo-service/`)
- [MongoDB](https://www.mongodb.com/) (local or MongoDB Atlas URI in `server/.env`)
- **GNU Make** (required to run `make demo` and other `Makefile` shortcuts)

> **Need to install `make`?**
> - **Windows:** `winget install GnuWin32.Make` (or `scoop install make` / `choco install make`)
> - **macOS:** `xcode-select --install` (or `brew install make`)
> - **Ubuntu / Debian:** `sudo apt-get install build-essential`
> - **Fedora / RHEL:** `sudo dnf install make`

### One-Command Demo Launch (`make demo`)

```bash
# 1. Clone the repository
git clone https://github.com/Ashvinigowda/civictracker.git

# 2. Navigate into the project directory
cd civictracker

# 3. Install frontend, backend, and Python dependencies
make install

# 4. Configure backend environment variables (add your MONGO_URI)
cp server/.env.example server/.env

# 5. Launch YOLO (:5001), Backend (:5000), and Frontend (:8080) and open the browser
make demo
```

Once ready, **http://localhost:8080** opens automatically in your default browser. Press `Ctrl+C` in the terminal to stop all services cleanly.

*(If you don't have `make` installed yet, you can also run `node scripts/demo.mjs` directly.)*

---

## Available Make Targets & Scripts

| Command | Description |
|---|---|
| `make demo` | Start YOLO, Backend, and Frontend and open `http://localhost:8080` |
| `make dev` | Start all three services without opening a browser tab |
| `make install` | Install frontend (`pnpm`), backend Node, and Python (`pip`) dependencies |
| `make test` | Run frontend (`vitest`), backend (`node --test`), and YOLO (`pytest`) test suites |
| `make lint` | Run ESLint on the frontend |
| `make typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `make build` | Build the production frontend bundle (`vite build`) |
| `pnpm run preview` | Preview the built production frontend locally |

---

## Project Structure

```
civictrack-ai/
├── docs/                    # Project documentation & guides (see docs/README.md)
├── public/                  # Static assets, sitemap.xml, robots.txt
├── scripts/
│   └── demo.mjs             # Cross-platform launcher used by `make demo`
├── server/                  # Express.js backend, MongoDB models & API tests
│   └── test/                # Backend unit & API tests (node --test)
├── yolo-service/            # Flask + YOLOv8 AI service & pytest suite
├── src/                     # Frontend React + TypeScript application
│   ├── components/          # Shared UI components (Navbar, Footer, Layout, SEO)
│   ├── contexts/            # AuthContext provider
│   ├── data/                # Mock issues, notifications & types
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # API client & utilities (api.ts, utils.ts)
│   ├── locales/             # i18n translations (en, hi, kn)
│   └── pages/               # Application route pages
├── test/                    # Frontend unit & component test suites (Vitest + RTL)
├── Makefile                 # Project task runner (`make demo`, `make test`, etc.)
├── components.json          # shadcn/ui configuration
├── tailwind.config.ts       # Tailwind CSS configuration
├── vite.config.ts           # Vite bundler configuration
├── vitest.config.ts         # Vitest test configuration
└── tsconfig.json            # TypeScript configuration
```

---

## System Architecture

![System Architecture](public/CivicTracker-System-Architecture.png)

> **Note**: An editable version of this architecture diagram is available at [`public/raw-editiable-system-architecture.excalidraw`](public/raw-editiable-system-architecture.excalidraw). You can open it in [Excalidraw](https://excalidraw.com/) to edit.

---

## How It Works



1. **Report** — A citizen spots an issue and submits it with a photo, type, and location.
2. **Detect** — The AI pipeline analyzes the image and auto-categorizes the problem.
3. **Assign** — The issue is routed to the relevant municipal department via the admin dashboard.
4. **Track** — The citizen can check the complaint's status at any time using their unique ID.
5. **Resolve** — Once fixed, the authority marks it as resolved and the map updates in real time.

---

## Design System

CivicTrack AI uses a custom Tailwind design system built around civic clarity and accessibility:

- **Color Palette**: Primary civic blue, accent green (resolved), amber (in-progress), destructive red (pending)
- **Typography**: `font-heading` for display text, system font stack for body
- **Components**: Consistent `civic-card`, `civic-badge-*`, and `stat-card` utility classes
- **Animations**: Subtle `animate-fade-in` and `animate-count-up` for a polished feel

---

## Documentation

Full documentation for reviewers and contributors is available in the [**docs/**](./docs/README.md) folder:

- [**Documentation Index**](./docs/README.md) — Overview & quick navigation
- [**System Architecture**](./docs/ARCHITECTURE.md) — Service topology, state machines, AI flow & ER diagrams
- [**API Reference**](./docs/API_REFERENCE.md) — REST endpoints, rate limits, auth & YOLO service
- [**Frontend Guide**](./docs/FRONTEND_GUIDE.md) — Routes, RBAC, i18n, SEO & testing
- [**Backend Setup**](./docs/BACKEND_SETUP.md) — MongoDB, Express & YOLO local setup
- [**Deployment Guide**](./docs/DEPLOYMENT.md) — Docker, environment variables & production checklist
- [**Changelog**](./docs/CHANGELOG.md) — Version history (`v1.0.0`)

---

## Testing

```bash
# Run all frontend, backend, and YOLO service tests
make test

# Or run frontend tests only
pnpm test
pnpm run test:watch
```

Frontend tests live in `test/` (and `src/test/`) using [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), backend tests live in `server/test/` using `node --test`, and AI service tests live in `yolo-service/test_app.py` using `pytest`.


## Contributing & Governance

Contributions, bug reports, and feature requests are welcome! Please read our [**Contributing Guide**](./CONTRIBUTING.md), [**Code of Conduct**](./CODE_OF_CONDUCT.md), and [**Security Policy**](./SECURITY.md) before getting started.

## License

This project is licensed under the **[MIT License](./LICENCE)** — see the [`LICENCE`](./LICENCE) file for full details.


<div align="center">
  <sub>Built with ❤️ to make cities better, one report at a time.</sub>
</div>

---
