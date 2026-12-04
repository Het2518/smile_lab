# Security, Architecture & Deployment Guide

## 1. Defense-in-Depth Security Controls

### Authentication & Session Management
- Passwords hashed with `bcryptjs` (cost factor 12).
- Short-lived JWT access tokens (`15m`) stored in `HttpOnly`, `SameSite` cookies — never stored in `localStorage`.
- Rotating refresh tokens (`7d`) stored as SHA-256 hashes in MongoDB (`users.refreshTokens`); token reuse immediately revokes all active tokens for that user.
- Brute-force lockout after 5 consecutive failed logins (15-minute cooldown) + Express rate limiting (`loginLimiter`).

### Authorization & CSRF
- Every protected route enforces `requireAuth` and `requireRole(...)` (`super_admin`, `admin`, `editor`) on the backend.
- Double-submit cookie CSRF protection (`smile_csrf_token` cookie matched against `X-CSRF-Token` header) on all state-changing authenticated requests.

### Input & Database Hardening
- Strict `zod` schemas on every request body strip unknown keys (mass-assignment protection).
- `sanitizeRequest` recursively strips `$` operators and `.` keys to defend against MongoDB NoSQL injection.
- All `:id` route parameters validated via `validateObjectIdParam`.
- `helmet` security headers, `cors` origin allowlist, `1mb` JSON payload limit, and 30-second request timeouts.
- Production error handler suppresses stack traces and internal paths.

### File Upload Security
- Multer buffers uploads in memory first (`memoryStorage`).
- Magic-byte inspection (`validateFileMagicBytes`) verifies binary file headers (`PNG`, `JPEG`, `GIF`, `WebP`, `%PDF-`) against declared MIME types — spoofed scripts or renamed executables are rejected before touching disk.
- Files stored under randomized `crypto.randomUUID()` names with path-traversal boundary verification (`diskPath.startsWith(UPLOADS_ROOT)`).

### Audit Logging
- Administrative logins, content creations, edits, deletions, permission changes, and settings updates are recorded in `auditlogs` with password/token redaction.

---

## 2. Database Backup & Restore Procedures

### Backup (MongoDB Dump)
```bash
mongodump --uri="<MONGODB_URI>" --out=./backups/smile_lab_$(date +%Y%m%d)
```

### Restore
```bash
mongorestore --uri="<MONGODB_URI>" --drop ./backups/smile_lab_YYYYMMDD/smile_lab
```

Always also back up `server/uploads/images/` and `server/uploads/pdfs/` alongside database dumps.

---

## 3. Production Deployment Checklist (Vercel Frontend + Render Backend)
1. **MongoDB Atlas**: Whitelist `0.0.0.0/0` (or Render's outbound IPs) under **Atlas → Network Access**, and run `npm run seed` against your Atlas `MONGODB_URI`.
2. **Render (Backend `server/`)**:
   - Use [render.yaml](file:///c:/Users/VASU%20MONPARA/OneDrive/Desktop/SMILE%20LAB/render.yaml) or create a Web Service with Root Directory `server`, Build `npm install`, Start `npm start`, Health Check `/api/health`.
   - Set `NODE_ENV=production`, `COOKIE_SAME_SITE=none`, `ALLOW_VERCEL_PREVIEWS=true`, `MONGODB_URI`, `CLIENT_URL=https://<your-vercel-app>.vercel.app`, and strong 64-byte `JWT_SECRET` / `JWT_REFRESH_SECRET`.
3. **Vercel (Frontend + Admin CMS `client/`)**:
   - Import the repo with Root Directory `client`, Framework `Vite`, Build `npm run build`, Output `dist`.
   - [client/vercel.json](file:///c:/Users/VASU%20MONPARA/OneDrive/Desktop/SMILE%20LAB/client/vercel.json) handles SPA fallback routing for `/admin`, `/people`, `/publications`, etc.
   - Set `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.
4. **Cross-Origin Auth & CSRF**: Production cookies automatically use `SameSite=None; Secure; HttpOnly`, and the Axios client stores the response-issued `csrfToken` in memory (`X-CSRF-Token`) so Admin CMS mutations work seamlessly across `vercel.app` and `onrender.com` without storing tokens in `localStorage`.
