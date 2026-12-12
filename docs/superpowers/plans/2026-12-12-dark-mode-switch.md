# Dark Mode Switch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a persistent 1-click Light/Dark mode switch using `next-themes`, placed in the public navbar and both dashboards, with dark-mode CSS fixes for status badges and the OpenStreetMap view.

**Architecture:** Wrap the root `App` in `next-themes`'s `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`) so Tailwind's `.dark` CSS variables and `sonner` toasts synchronize automatically. Build a reusable `ThemeToggle` button mounted in `Navbar`, `AdminDashboard`, and `MemberDashboard`, and polish light-only styles in `src/index.css` and `src/pages/IssuesMap.tsx`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS (`darkMode: ["class"]`), `next-themes` (`^0.4.6`), `lucide-react`, Vitest + React Testing Library (`jsdom`).

**Spec:** `docs/superpowers/specs/2026-12-12-dark-mode-switch-design.md`

## Global Constraints

- Reuse `next-themes` (`^0.4.6`) already in `package.json`; add no new dependencies.
- Keep `tailwind.config.ts` (`darkMode: ["class"]`) and existing `.dark` CSS tokens in `src/index.css`.
- Keep keyless OpenStreetMap tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) in `src/pages/IssuesMap.tsx`.
- `ThemeToggle` MUST always render a non-empty `aria-label` (even before mount) so `Navbar`'s existing mobile menu test (`getByRole("button", { name: "" })`) continues to uniquely match the hamburger button.
- All Vitest tests (`pnpm test`) and production build (`pnpm build`) must pass.

## Review Focus

- **Unnamed button collision in `Navbar`:** If `ThemeToggle` renders without an `aria-label` before mount, `test/components.test.tsx` (`getByRole("button", { name: "" })`) fails -> pin a test asserting `ThemeToggle` always has a non-empty accessible name.
- **Persisted `"dark"` theme on reload:** When `localStorage` already contains `theme: "dark"`, mounting the app must apply `dark` on `document.documentElement` and label the toggle `"Switch to light mode"` -> pin a test with pre-seeded `localStorage`.
- **System-dark toggle direction:** When `theme` is `"system"` and `matchMedia("(prefers-color-scheme: dark)")` matches `true`, clicking the toggle must switch to `"light"` (using `resolvedTheme`, not `theme`) -> pin a test mocking `matchMedia` `matches: true`.
- **Dashboard reachability:** `AdminDashboard` and `MemberDashboard` do not wrap in `Layout`/`Navbar`, so both must render the theme toggle -> pin assertions in `test/pages.test.tsx`.
- **Dark-mode hover visibility on `IssuesMap`:** `hover:bg-black/5` is invisible on dark cards and buttons -> replace with `hover:bg-muted/60` and pin a class assertion in `test/pages.test.tsx`.

---

### Task 1: Create `ThemeToggle` and mount `ThemeProvider` in `App`

**Files:**
- Create: `src/components/ThemeToggle.tsx`
- Modify: `src/App.tsx:1-68`
- Test: `test/components.test.tsx`

**Interfaces:**
- Consumes: `ThemeProvider`, `useTheme` from `next-themes`; `Button`, `type ButtonProps` from `@/components/ui/button`; `Sun`, `Moon` from `lucide-react`.
- Produces: `export function ThemeToggle({ showLabel = false, className, variant = "ghost" }: ThemeToggleProps): JSX.Element` where `ThemeToggleProps` is `{ showLabel?: boolean; className?: string; variant?: ButtonProps["variant"] }`.

- [ ] **Step 1: Write the failing tests for `ThemeToggle` and `ThemeProvider` wiring**

Add to `test/components.test.tsx`:

```tsx
import { vi } from "vitest";
import { ThemeProvider } from "next-themes";
import { ThemeToggle } from "@/components/ThemeToggle";
import App from "@/App";

it("ThemeToggle always has an accessible name, toggles dark class, and respects system-dark resolution", async () => {
  const originalMatchMedia = window.matchMedia;
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-color-scheme: dark)",
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  try {
    render(
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ThemeToggle />
      </ThemeProvider>
    );

    const toggle = await screen.findByRole("button", { name: /switch to light mode/i });
    expect(document.documentElement).toHaveClass("dark");

    fireEvent.click(toggle);
    expect(await screen.findByRole("button", { name: /switch to dark mode/i })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass("dark");
  } finally {
    window.matchMedia = originalMatchMedia;
  }
});

it("App mounts ThemeProvider and honors persisted dark theme in localStorage", async () => {
  localStorage.setItem("theme", "dark");
  window.history.pushState({}, "", "/");
  render(<App />);

  await waitFor(() => {
    expect(document.documentElement).toHaveClass("dark");
  });
});
```

(Also ensure `document.documentElement.classList.remove("dark")` runs in `beforeEach` in `test/components.test.tsx` and import `waitFor` from `@testing-library/react`.)

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test test/components.test.tsx`
Expected: FAIL because `src/components/ThemeToggle.tsx` does not exist yet.

- [ ] **Step 3: Implement `ThemeToggle` in `src/components/ThemeToggle.tsx`**

Implement `ThemeToggle({ showLabel = false, className, variant = "ghost" }: ThemeToggleProps)`:
- Track `mounted` via `useState(false)` + `useEffect(() => setMounted(true), [])`.
- Read `{ resolvedTheme, setTheme } = useTheme()`.
- Compute `isDark = mounted && resolvedTheme === "dark"`.
- Render a `<Button type="button" variant={variant} size={showLabel ? "sm" : "icon"} ...>` with `aria-label={!mounted ? "Toggle theme" : isDark ? "Switch to light mode" : "Switch to dark mode"}` and `onClick={() => setTheme(isDark ? "light" : "dark")}`.
- Render `<Sun className="h-4 w-4" />` when `isDark` and `<Moon className="h-4 w-4" />` otherwise; when `showLabel` is `true`, render `<span>{isDark ? "Light Mode" : "Dark Mode"}</span>` next to the icon.

- [ ] **Step 4: Mount `ThemeProvider` in `src/App.tsx`**

Wrap `<QueryClientProvider>`'s children (or wrap `<QueryClientProvider>` itself) with `<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>` imported from `next-themes`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm test test/components.test.tsx`
Expected: PASS (all tests in `test/components.test.tsx` pass).

- [ ] **Step 6: Commit**

```bash
git add src/components/ThemeToggle.tsx src/App.tsx test/components.test.tsx
git commit -m "feat: add ThemeToggle component and mount ThemeProvider"
```

---

### Task 2: Add `ThemeToggle` to `Navbar`, `AdminDashboard`, and `MemberDashboard`

**Files:**
- Modify: `src/components/Navbar.tsx:1-92`
- Modify: `src/pages/AdminDashboard.tsx:1-130`
- Modify: `src/pages/MemberDashboard.tsx:1-70`
- Test: `test/components.test.tsx`, `test/pages.test.tsx`

**Interfaces:**
- Consumes: `ThemeToggle` from `@/components/ThemeToggle`.

- [ ] **Step 1: Write failing tests for `Navbar`, `AdminDashboard`, and `MemberDashboard` theme toggle placement**

In `test/components.test.tsx`, update `"Navbar renders navigation links and toggles mobile menu"` (or add a test right below it) wrapping `<Navbar />` in `<ThemeProvider attribute="class" defaultTheme="light">` and asserting:
- Desktop theme toggle button (`screen.getByRole("button", { name: /switch to dark mode/i })`) is rendered alongside navigation links.
- Existing `screen.getByRole("button", { name: "" })` still uniquely opens the mobile menu, and clicking it reveals a labeled `"Dark Mode"` toggle button in the mobile menu.

In `test/pages.test.tsx`, update `renderWithProviders` to wrap with `<ThemeProvider attribute="class" defaultTheme="light">` and in `"AdminDashboard and MemberDashboard render issues and stats"` assert:
- `AdminDashboard` renders a button matching `/switch to dark mode|dark mode/i`.
- `MemberDashboard` renders a button matching `/switch to dark mode/i`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm test test/components.test.tsx test/pages.test.tsx`
Expected: FAIL because `Navbar`, `AdminDashboard`, and `MemberDashboard` do not render `ThemeToggle` yet.

- [ ] **Step 3: Add `ThemeToggle` to `src/components/Navbar.tsx`**

- In the desktop nav container (`hidden md:flex items-center gap-1`), render `<ThemeToggle className="ml-1 rounded-full" />` next to the `Admin` link.
- In the mobile menu drawer (`{open && ...}`), render `<ThemeToggle showLabel variant="outline" className="w-full justify-start rounded-xl" />`.

- [ ] **Step 4: Add `ThemeToggle` to `src/pages/AdminDashboard.tsx` and `src/pages/MemberDashboard.tsx`**

- In `AdminDashboard.tsx`:
  - Sidebar footer (`div.p-3.border-t`): render `<ThemeToggle showLabel className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground" />` above the `Logout` button.
  - Mobile header (`div.md:hidden ...`): render `<ThemeToggle />` alongside the tab buttons.
- In `MemberDashboard.tsx`:
  - Header action group (`div.flex.items-center.gap-4` next to `Logout`): render `<ThemeToggle variant="outline" />`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `pnpm test test/components.test.tsx test/pages.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/components/Navbar.tsx src/pages/AdminDashboard.tsx src/pages/MemberDashboard.tsx test/components.test.tsx test/pages.test.tsx
git commit -m "feat: add dark mode toggle to navbar and dashboards"
```

---

### Task 3: Dark-mode CSS polish for badges, Leaflet map, and `IssuesMap` hover states

**Files:**
- Modify: `src/index.css:106-130`
- Modify: `src/pages/IssuesMap.tsx:108-180`
- Test: `test/pages.test.tsx`

**Interfaces:**
- Consumes: `.dark` root class managed by `next-themes` `ThemeProvider`.

- [ ] **Step 1: Write failing test for theme-aware `IssuesMap` hover classes and dark CSS rules**

In `test/pages.test.tsx` inside `"IssuesMap renders markers and opens issue details on marker click"`:
- Assert the issue list card button does not contain `hover:bg-black/5` and uses `hover:bg-muted/60`.
- After clicking a marker to open the detail card, assert the close button (`selected` header button) does not contain `hover:bg-black/5` and uses `hover:bg-muted/60`.
- Add a test reading `src/index.css` via Node `fs.readFileSync` verifying `.civic-badge-progress` includes `dark:` styling and `.dark .leaflet-tile-pane` filter rule is defined.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test test/pages.test.tsx`
Expected: FAIL because `IssuesMap.tsx` still uses `hover:bg-black/5` and `src/index.css` lacks the dark rules.

- [ ] **Step 3: Update `src/index.css` and `src/pages/IssuesMap.tsx`**

In `src/index.css`:
- Update `.civic-badge-progress`:
  ```css
  .civic-badge-progress {
    @apply bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-medium text-xs px-2.5 py-1 rounded-full;
  }
  ```
- Add dark Leaflet rules after `.true-glass`:
  ```css
  .dark .leaflet-tile-pane {
    filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
  }

  .dark .leaflet-popup-content-wrapper,
  .dark .leaflet-popup-tip {
    background: hsl(var(--card));
    color: hsl(var(--card-foreground));
  }
  ```

In `src/pages/IssuesMap.tsx`:
- Line 112: change `hover:bg-black/5` to `hover:bg-muted/60` and add `aria-label="Close issue details"`.
- Line 174: change `hover:bg-black/5` to `hover:bg-muted/60`.

- [ ] **Step 4: Run full test suite, linter, and production build**

Run: `pnpm test; pnpm lint; pnpm build`
Expected: All 6 test files pass, `eslint` exits 0 (or note any pre-existing lint issues if unrelated), and `vite build` succeeds cleanly.

- [ ] **Step 5: Commit**

```bash
git add src/index.css src/pages/IssuesMap.tsx test/pages.test.tsx
git commit -m "style: polish dark mode contrast for badges and Leaflet map"
```
