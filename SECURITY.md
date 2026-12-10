# Security Policy

## Supported Versions

Security fixes and dependency updates are maintained for the following versions of **CivicTrack AI**:

| Version | Supported |
| :--- | :--- |
| `1.0.x` | :white_check_mark: Yes |
| `< 1.0.0` | :x: No (pre-release) |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues, pull requests, or discussions.**

If you discover a security vulnerability in CivicTrack AI (frontend, Express API, MongoDB models, or YOLOv8 Flask service), please report it privately:

- **Email:** `support@civictrack.ai`
- **Subject Line:** `[SECURITY] Brief summary of the issue`

Please include:
1. A clear description of the vulnerability and affected component/file.
2. Step-by-step instructions or a minimal proof of concept to reproduce the issue.
3. Potential impact (e.g., authentication bypass, privilege escalation, injection, SSRF, XSS).
4. Any suggested remediation, if known.

### Disclosure & Response Timeline

- **Acknowledgment:** Within **48 hours** of receiving your report.
- **Triage & Assessment:** Within **5 business days**, with severity confirmation.
- **Remediation:** Critical and high-severity issues are prioritized for patching and release in the next `1.0.x` patch version.
- **Coordinated Disclosure:** We ask that you keep details confidential until a fix is released and verified.

---

## Built-In Security Controls

CivicTrack AI implements several baseline safeguards across the stack:

- **Password Hashing:** User passwords are salted and hashed with `bcrypt` (cost factor `10`) before persistence in `server/models/User.js`.
- **JWT Authentication & RBAC:** Session tokens are signed via `jsonwebtoken` (`7d` expiry) and enforced by `authenticate` and `authorize(...)` middleware (`server/index.js`), paired with client-side `ProtectedRoute` guards (`src/App.tsx`).
- **Rate Limiting:** `express-rate-limit` protects authentication (`authLimiter`: 10 req / 15 min), read endpoints (`readLimiter`: 100 req / 15 min), and write/AI endpoints (`writeLimiter`: 30 req / 15 min).
- **Input Validation & Allowlists:** Login/signup validate email/string inputs to prevent NoSQL operator objects, and `GET /api/issues` validates `role` against `VALID_ROLES`.
- **Safe URL Handling:** Uploaded preview URLs in `src/pages/ReportIssue.tsx` restrict image previews to `blob:` and `data:` protocols.

---

## Production Hardening Recommendations

When deploying CivicTrack AI in production:
- Always set a strong, unique `JWT_SECRET` in `server/.env` (never rely on the development fallback `'secretkey'`).
- Restrict `CORS` origins in `server/index.js` and `yolo-service/app.py` to your trusted frontend domain.
- Serve all traffic over HTTPS behind a reverse proxy.
- Keep Node.js, npm/pnpm, and Python dependencies up to date.
