# Frontend Guide

The CivicTrack AI frontend is a React 18 + TypeScript single-page application built with Vite, Tailwind CSS, shadcn/ui, TanStack Query, React Router, and Leaflet.

---

## Routes & Access Control

Defined in `src/App.tsx`:

| Path | Page Component | Access | Search Indexing (`robots`) |
| :--- | :--- | :--- | :--- |
| `/` | `Index` | Public | `index, follow` |
| `/report` | `ReportIssue` | Public | `index, follow` |
| `/track` | `TrackComplaint` | Public | `index, follow` |
| `/map` | `IssuesMap` | Public | `index, follow` |
| `/login` | `Login` | Public | `noindex, nofollow` |
| `/signup` | `Signup` | Public | `noindex, nofollow` |
| `/admin` | `AdminDashboard` | `ProtectedRoute` (`ADMIN`) | `noindex, nofollow` |
| `/member` | `MemberDashboard` | `ProtectedRoute` (`BBMP`, `BWSSB`, `BESOM`, `PWD`, `SANITATION`, `WATER`, `ELECTRICITY`) | `noindex, nofollow` |
| `*` | `NotFound` | Public fallback | `noindex, nofollow` |

```mermaid
flowchart TD
    Request["Navigate to Protected Route"] --> HasUser{"user in AuthContext?"}
    HasUser -->|"No"| ToLogin["Redirect to /login"]
    HasUser -->|"Yes"| RoleOK{"user.role in allowedRoles?"}
    RoleOK -->|"No"| ToHome["Redirect to /"]
    RoleOK -->|"Yes"| Render["Render Protected Dashboard"]
```

---

## Key Modules (`src/`)

- **`src/lib/api.ts`**: Typed fetch wrappers (`getIssues`, `getIssueById`, `reportIssue`, `updateIssueStatus`, `assignIssue`, `signupUser`, `loginUser`, `getNotifications`) and `authFetch` (injects `Authorization: Bearer <token>` from `localStorage`).
- **`src/contexts/AuthContext.tsx` & `src/hooks/useAuth.ts`**: Manages authenticated `user` and `token`, persists session in `localStorage("auth")`, and performs role-based post-login redirects.
- **`src/components/SEO.tsx`**: Synchronizes `document.title`, `<meta name="description">`, `keywords`, `robots`, `<link rel="canonical">`, Open Graph (`og:*`), and Twitter Card (`twitter:*`) tags per route, defaulting `og:image` and `twitter:image` to `/dashboard.png`.
- **`src/components/Layout.tsx`, `Navbar.tsx`, `Footer.tsx`**: Shared glassmorphic navigation bar, main content slot, and site footer.
- **`src/i18n.ts` & `src/locales/`**: `i18next` configuration with English (`en.json`), Hindi (`hi.json`), and Kannada (`kn.json`) translations, plus `LanguageSelector.tsx`.

---

## SEO & Social Previews

- Base metadata, Open Graph tags (`/dashboard.png`, `1893x910`), Twitter `summary_large_image` tags, and JSON-LD `WebApplication` schema live in `index.html`.
- Public crawler rules and `Sitemap` pointer are in `public/robots.txt`.
- Public routes are listed in `public/sitemap.xml`.

---

## Unit Testing (`test/` & `src/test/`)

Tests run with **Vitest** and **React Testing Library** in a `jsdom` environment (`vitest.config.ts`, `src/test/setup.ts`).

| Test File | Coverage |
| :--- | :--- |
| `test/utils.test.ts` | `cn()` Tailwind helper, `mockIssues` / `notifications` shape, i18n locale key parity |
| `test/api.test.ts` | All API functions in `src/lib/api.ts`, Bearer header injection, error handling |
| `test/auth.test.tsx` | `AuthProvider`, `useAuth`, `localStorage` hydration/recovery, role redirects, `logout` |
| `test/components.test.tsx` | `Navbar`, `Footer`, `Layout`, `NavLink`, `LanguageSelector`, `SEO` |
| `test/pages.test.tsx` | All 9 page components and `ProtectedRoute` redirect behavior |
| `src/test/seo.test.tsx` | `SEO` head tag updates and duplicate-tag prevention |

Run tests with:

```bash
pnpm test
```
