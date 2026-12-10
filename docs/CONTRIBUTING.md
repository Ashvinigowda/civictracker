# Contributing to CivicTrack AI

Thank you for your interest in contributing to **CivicTrack AI**! Community contributions help make civic issue reporting, AI classification, and transparent tracking better for everyone.

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

---

## Ways to Contribute

- **Report bugs:** Open an issue with clear reproduction steps, expected vs. actual behavior, and environment details.
- **Suggest enhancements:** Share ideas for new features, accessibility improvements, localization (`src/locales/`), or SEO/performance upgrades.
- **Submit pull requests:** Fix bugs, add unit tests, improve documentation, or implement features.

---

## Getting Started

### Prerequisites

- **Node.js** v18+ (Node 20 recommended)
- **pnpm** (`corepack enable` or `npm install -g pnpm`)
- **Python** 3.10+ (for `yolo-service/`)
- **MongoDB** connection string (for `server/`)

### Local Setup

1. **Fork and clone the repository:**

   ```bash
   git clone https://github.com/<your-username>/civictracker.git
   cd civictracker
   ```

2. **Install frontend dependencies:**

   ```bash
   pnpm install
   ```

3. **Run the frontend development server:**

   ```bash
   pnpm run dev
   ```

4. **Backend & AI service (optional, for full-stack work):**
   - Configure `server/.env` based on `server/.env.example`, install dependencies (`cd server && npm install`), and run `npm run dev`.
   - Set up `yolo-service/` using `pip install -r yolo-service/requirements.txt` and run `python app.py`.

---

## Development Workflow

1. **Create a feature or fix branch** from `main`:

   ```bash
   git checkout -b feat/your-feature-name
   # or
   git checkout -b fix/short-bug-description
   ```

2. **Follow project conventions:**
   - Keep TypeScript types strict and avoid duplicating logic across components.
   - Update SEO metadata (`<SEO />`) if adding a new route/page in `src/pages/`.
   - Add or update unit tests in `test/` for any new utilities, API functions, components, or pages.
   - Preserve existing translations across `src/locales/en.json`, `hi.json`, and `kn.json` when changing UI copy.

3. **Run verification checks before committing:**

   ```bash
   pnpm test
   pnpm exec tsc --noEmit
   pnpm run build
   pnpm exec eslint <changed-files>
   ```

4. **Use clear, conventional commit messages:**
   - `feat: add ...`
   - `fix: resolve ...`
   - `test: add unit tests for ...`
   - `docs: update ...`

---

## Pull Request Guidelines

- Keep pull requests focused on a single concern.
- Reference any related issue number in your PR description.
- Include screenshots or recordings for UI changes.
- Ensure all unit tests and production builds pass before requesting a review.

---

## Questions?

Reach out via GitHub Issues or contact the maintainers at **support@civictrack.ai**.
