# QRCoder

Turn any file into an instant, scannable QR code.

## Features
- **Brand Identity**: Minimalist text-only `QRCoder` logo (`#FE2C55` + `#111111`), white/soft-pink (`#FFF1F4`) SaaS UI.
- **File Upload & QR Generation**: Drag-and-drop upload for images, PDFs, Office documents, and videos (up to 50 MB). Custom QR foreground/background colors, high-res PNG & SVG downloads, copy & share links.
- **Smartphone Viewer**: Mobile-first public viewer (`/v/:shortCode`) with inline image, PDF, and video playback, plus one-tap Download and Share.
- **Dashboard & Analytics**: Overview metrics, QR management (search, filter, rename, pause/reactivate, delete), and 7-day scan analytics.
- **PWA**: Installable on desktop and mobile via `manifest.webmanifest` and `sw.js`.
- **Security**: JWT authentication, `helmet`, rate limiting, file type/size validation, and unguessable short codes.

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The API runs on `http://localhost:5000`. By default, it uses a local persistent JSON store (`backend/data/db.json`) and local disk storage (`backend/uploads/`). To use PostgreSQL or Supabase, set `DATABASE_URL` in `backend/.env` and run `backend/schema.sql`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`.

## Production Deployment
- **Frontend**: Run `cd frontend && npm run build` and deploy `frontend/dist` to Vercel, Netlify, or Cloudflare Pages. Set `VITE_API_URL` and `VITE_PUBLIC_APP_URL` to your production domains.
- **Backend**: Deploy `backend/` to Render, Railway, Fly.io, or a VPS with `npm start`. Set `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, and `PUBLIC_BASE_URL`.
# QrCoder
