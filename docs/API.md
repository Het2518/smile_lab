# SMILE Lab REST API Reference

Base URL (Development): `http://localhost:5000/api`

All responses follow a consistent envelope:
- Success: `{ "success": true, "data": ... }` (paginated endpoints include `"meta": { page, limit, total, totalPages }`)
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details": ... } }`

---

## Health & SEO
- `GET /api/health` — Returns service uptime, environment, and MongoDB connection state.
- `GET /robots.txt` & `GET /sitemap.xml` — Dynamic crawler directives and XML sitemap.

## Public Bootstrap
- `GET /api/public/bootstrap` — Returns `settings`, `navigation` (`header`, `footer`), enabled & ordered `sections`, `researchAreas`, `featuredProjects`, `featuredPublications`, `researchers`, `latestNews`, `galleryMedia`, and real database `stats`.

## Authentication & RBAC (`/api/auth`)
Cookie-based `HttpOnly` JWT access token (`15m`) + rotating refresh token (`7d`) + `X-CSRF-Token` header for state-changing requests.
- `POST /api/auth/login` — Rate-limited login with 5-attempt lockout protection.
- `POST /api/auth/refresh` — Rotates refresh token and issues fresh access + CSRF cookies.
- `POST /api/auth/logout` — Revokes active refresh token and clears cookies.
- `GET /api/auth/me` — Returns current authenticated user profile.
- `POST /api/auth/change-password` — Updates password and revokes existing sessions.
- `GET /api/auth/users` (`super_admin`) — Lists CMS accounts.
- `POST /api/auth/users` (`super_admin`) — Creates `super_admin`, `admin`, or `editor`.
- `PATCH /api/auth/users/:id` (`super_admin`) — Updates role, active status, or password.
- `DELETE /api/auth/users/:id` (`super_admin`) — Deletes user (prevents self-deletion).
- `GET /api/auth/audit-logs` (`super_admin`, `admin`) — Paginated administrative audit trail.

## Website Settings, Homepage & Navigation
- `GET /api/settings` — Fetches global settings.
- `PATCH /api/settings` (`super_admin`, `admin`) — Updates lab branding, colors, typography, hero, ticker, opening banner, about, contact, footer, and SEO.
- `GET /api/homepage-sections` — Lists homepage sections ordered by `order`.
- `POST /api/homepage-sections` (`super_admin`, `admin`) — Adds section.
- `PATCH /api/homepage-sections/reorder` (`super_admin`, `admin`) — Reorders sections via `{ orderedIds: [...] }`.
- `PATCH /api/homepage-sections/:id` (`super_admin`, `admin`) — Updates or toggles `isEnabled`.
- `DELETE /api/homepage-sections/:id` (`super_admin`, `admin`) — Deletes section.
- `GET /api/navigation`, `POST /api/navigation`, `PATCH /api/navigation/:id`, `DELETE /api/navigation/:id`.

## Content Resources
- **Dashboard Overview**: `GET /api/admin/overview` (`super_admin`, `admin`, `editor`)
- **People**: `GET /api/researchers`, `GET /api/researchers/:slug`, `POST /api/researchers`, `PATCH /api/researchers/:id`, `DELETE /api/researchers/:id`
- **Research Areas**: `GET /api/research-areas`, `GET /api/research-areas/:slug`, `POST /api/research-areas`, `PATCH /api/research-areas/:id`, `DELETE /api/research-areas/:id`
- **Projects**: `GET /api/projects`, `GET /api/projects/:slug`, `POST /api/projects`, `PATCH /api/projects/:id`, `DELETE /api/projects/:id`
- **Publications**: `GET /api/publications` (supports `category`, `year`, `q`, `sort`, `page`, `limit`), `GET /api/publications/:slug`, `POST /api/publications`, `PATCH /api/publications/:id`, `DELETE /api/publications/:id`
- **News**: `GET /api/news`, `GET /api/news/:slug`, `POST /api/news`, `PATCH /api/news/:id`, `DELETE /api/news/:id`
- **Events**: `GET /api/events`, `POST /api/events`, `PATCH /api/events/:id`, `DELETE /api/events/:id`
- **Facilities**: `GET /api/facilities`, `POST /api/facilities`, `PATCH /api/facilities/:id`, `DELETE /api/facilities/:id`

## Media Library (`/api/media`)
- `GET /api/media` (`super_admin`, `admin`, `editor`) — Lists media assets.
- `POST /api/media/upload` (`super_admin`, `admin`, `editor`) — Multipart upload (`file`), validates magic bytes & size before saving.
- `PUT /api/media/:id/replace` (`super_admin`, `admin`, `editor`) — Replaces asset and updates URL references.
- `PATCH /api/media/:id` (`super_admin`, `admin`, `editor`) — Updates `altText`, `caption`, `category`.
- `DELETE /api/media/:id` (`super_admin`, `admin`) — Checks references (`409 MEDIA_IN_USE` unless `?force=true`).

## Contact Inquiries (`/api/contact`)
- `POST /api/contact` — Public rate-limited submission with Zod validation + honeypot protection.
- `GET /api/contact`, `PATCH /api/contact/:id`, `DELETE /api/contact/:id` — Admin inbox management.
