# Dark Mode Switch Design

**Date:** 2026-12-12  
**Size:** Small change

## Intent & Why

CivicTrack AI already defines Tailwind `darkMode: ["class"]` in `tailwind.config.ts`, `.dark` CSS variables in `src/index.css`, and `next-themes` (`^0.4.6`) in `package.json` (used by `src/components/ui/sonner.tsx`), but no `ThemeProvider` or user-facing toggle is mounted. Adding a persistent dark mode switch makes the app comfortable in low-light environments across public pages, dashboards, and toasts.

## Goals, Non-Goals, and Anti-Goals

- **Goals:**
  - Mount `ThemeProvider` at the app root so `.dark` class toggling and `sonner` toast themes stay synchronized.
  - Provide an accessible 1-click Sun/Moon `ThemeToggle` button in the public `Navbar` (desktop + mobile) and in `AdminDashboard` and `MemberDashboard`.
  - Default to the user's OS preference (`system`) on first visit and persist explicit Light/Dark choices across reloads via `next-themes` (`localStorage`).
  - Fix existing light-only styling gaps (`.civic-badge-progress`, `hover:bg-black/5` in `IssuesMap`, and bright white OpenStreetMap tiles in dark mode).
- **Non-Goals:**
  - Redesigning the existing `.dark` color palette in `src/index.css`.
  - Adding a multi-theme selector beyond Light/Dark toggle or introducing paid map tile providers.
- **Anti-Goals:**
  - Breaking SSR/test environments where `window.matchMedia` or mounted theme state may be absent on first render (guard `ThemeToggle` mounted state cleanly so icons/labels never mismatch).
  - Adding an API-key-gated dark map basemap.

## Constraints

- Reuse `next-themes` (`^0.4.6`) already installed in `package.json`; add no new dependencies.
- Keep `tailwind.config.ts` (`darkMode: ["class"]`) and existing `.dark` CSS tokens in `src/index.css`.
- Keep OpenStreetMap keyless tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) in `src/pages/IssuesMap.tsx`.
- All existing and new Vitest tests (`pnpm test`) must pass.

## Approaches Considered

1. **Approach 1 — `next-themes` `ThemeProvider` + Reusable `ThemeToggle` across Navbar & Dashboards + Dark-Mode Polish (Selected)**
   - Wraps `App` in `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`), adds a 1-click Sun/Moon `ThemeToggle` in `Navbar`, `AdminDashboard`, and `MemberDashboard`, and fixes `.civic-badge-progress`, `IssuesMap` hover/button classes, and `.leaflet-tile-pane` dark styling.
   - *Trade-off:* Slightly broader touch surface than a navbar-only button, in exchange for consistent theming across dashboards, toasts, badges, and the map.
2. **Approach 2 — `next-themes` Minimal Navbar-Only Toggle**
   - Mounts `ThemeProvider` and adds a toggle only in `Navbar.tsx`.
   - *Trade-off:* Smallest diff, but leaves Admin/Member dashboards without a switch and leaves bright amber badges and bright white map tiles unadjusted in dark mode.
3. **Approach 3 — Custom `ThemeContext` without `next-themes`**
   - Manages `localStorage` and `document.documentElement.classList` manually.
   - *Trade-off:* Duplicates `next-themes` already in `package.json` and leaves `src/components/ui/sonner.tsx`'s `useTheme()` out of sync.

## Design

- **Root Provider (`src/App.tsx`):** Wrap the app inside `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`).
- **Toggle Component (`src/components/ThemeToggle.tsx`):** A compact `Button` (`variant="ghost"` or configurable `variant`/`className`) using `useTheme()` (`resolvedTheme` + `setTheme`). Clicking switches between `"light"` and `"dark"` (`setTheme(resolvedTheme === "dark" ? "light" : "dark")`), displays `Sun` when dark is active (to switch to light) and `Moon` when light is active (to switch to dark), and sets an accurate `aria-label` (e.g. `"Switch to light mode"` / `"Switch to dark mode"`). Guards hydration/test stability before mount with a deterministic fallback button so layout doesn't shift.
- **Placement:**
  - `src/components/Navbar.tsx`: Desktop action group next to `Admin`, and inside the mobile drawer (`md:hidden`) alongside/near the `Admin` link (with optional label on mobile).
  - `src/pages/AdminDashboard.tsx`: Sidebar footer above/beside `Logout` and in the mobile header (`md:hidden`).
  - `src/pages/MemberDashboard.tsx`: Header action group next to `Logout`.
- **Dark-Mode Polish:**
  - `src/index.css`: Update `.civic-badge-progress` to include `dark:bg-amber-950/60 dark:text-amber-300`, and add a CSS rule for `.dark .leaflet-tile-pane` (dark-toned invert/hue-rotate/brightness filter) plus dark-safe `.leaflet-popup-content-wrapper` / `.leaflet-popup-tip` colors so map popups and tiles match dark mode without an API key.
  - `src/pages/IssuesMap.tsx`: Replace `hover:bg-black/5` with `hover:bg-muted/60` on the close button and issue list cards so hover states are visible in both themes.

## What's Left to the Builder

- Exact icon sizing, spacing, and button variant alignment in `AdminDashboard` / `MemberDashboard` / `Navbar`.
- Unit tests covering `ThemeToggle`, `App` theme class toggling, and dashboard/navbar integration (including a `window.matchMedia` mock in `src/test/setup.ts` if `next-themes` requires it under `jsdom`).
