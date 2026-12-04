# SMILE Lab — Signal and Medical Image Learning Lab Platform

Complete full-stack MERN (JavaScript) web platform, REST API, and dynamic Admin Content Management System for **SMILE Lab at Dhirubhai Ambani University (formerly DA-IICT), Gandhinagar, Gujarat, India**.

---

## Architecture Overview

- **Public Website (`client/`)**: React 19, Vite, Tailwind CSS v4, React Router v7, TanStack Query, Axios, React Hook Form + Zod, Lucide React.
- **Backend API (`server/`)**: Node.js, Express 5, Mongoose 8, MongoDB, JWT (`HttpOnly` access + rotating refresh tokens), CSRF double-submit protection, Helmet, rate limiting, Zod validation, Multer + magic-byte upload verification.
- **Admin CMS (`/admin`)**: Secure role-based dashboard (`super_admin`, `admin`, `editor`) managing homepage sections & ordering, hero & news ticker, people profiles, research areas, projects, publications, news/events, media library, inquiries, theme/branding, navigation menus, users, and audit logs.

---

## Local Development Setup

### 1. Prerequisites
- **Node.js** >= 20
- **MongoDB** (Atlas cluster or local MongoDB Community Server on `mongodb://127.0.0.1:27017`)

### 2. Environment Configuration
Copy the example environment files if `.env` does not exist:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Key variables in `server/.env`:
- `PORT=5000`
- `MONGODB_URI=<your_mongodb_atlas_or_local_uri>`
- `MONGODB_FALLBACK_URI=mongodb://127.0.0.1:27017/smile_lab` *(optional local dev fallback)*
- `CLIENT_URL=http://localhost:5173`
- `JWT_SECRET` & `JWT_REFRESH_SECRET` *(use 64+ random characters in production)*

> **MongoDB Atlas Note**: If using MongoDB Atlas and you encounter `ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR` (SSL alert 80), verify that your current IP address is whitelisted under **Atlas → Network Access → IP Access List**.

### 3. Install Dependencies

```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 4. Seed Database & Initialize Admin Account

```bash
# Seed Super Admin + all verified SMILE Lab data (Dr. Ankit Vijayvargiya, M.Tech students, 55 publications/patents, 8 research areas, projects, news, events, media, settings)
npm run seed

# Or initialize/verify Super Admin only
npm run seed:admin
```

Default seeded Super Admin credentials (configured in `server/.env`):
- **Email**: `admin@smilelab.local` (or `ADMIN_SEED_EMAIL`)
- **Password**: set in `server/.env` (`ADMIN_SEED_PASSWORD`)
- **Admin URL**: http://localhost:5173/admin

> **Important**: Change the seeded admin password immediately after first sign-in in any shared or production environment.

### 5. Run Both Services Together

```bash
npm run dev
```

- **Public Website**: http://localhost:5173
- **Admin CMS**: http://localhost:5173/admin
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

Run services independently:
```bash
npm run dev:server
npm run dev:client
```

---

## Testing, Linting & Production Build

```bash
# Lint server and client
npm run lint

# Run automated backend API/security tests + frontend UI tests
npm test

# Build frontend for production
npm run build
```

---

## Documentation
- [API Documentation](docs/API.md)
- [Security, Architecture & Backup Guide](docs/SECURITY_AND_ARCHITECTURE.md)
