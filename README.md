# Trust One Hospital (Pvt.) — Separated Server & Frontend

This project is structured into separate `server/` (Express + TypeScript + MongoDB) and `frontend/` (Vite + React + React Router + TypeScript + Tailwind CSS v4) apps.

## Structure

```
trustone - v2/
├── server/     # Express + TypeScript + Mongoose API (Vercel Serverless ready via api/index.ts)
└── frontend/   # Vite + React 19 + TypeScript SPA (Vercel ready via vercel.json)
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Local or Atlas)

### Backend Setup (`server/`)
```bash
cd server
npm install
# Configure server/.env (see server/.env.example)
npm run dev
```
Runs at `http://localhost:5000` (API mounted at `/api/v1`, with `/api` alias for legacy Meta webhooks/OAuth callbacks).

### Frontend Setup (`frontend/`)
```bash
cd frontend
npm install
# Configure frontend/.env with VITE_API_BASE_URL=http://localhost:5000/api/v1
npm run dev
```
Runs at `http://localhost:5173`.

### Build Verification
```bash
# Server TypeScript check & build
cd server && npm run build

# Frontend TypeScript check & Vite build
cd frontend && npm run build
```

## API Endpoints (`/api/v1/...`)
- `GET /health`
- `GET /public/home`
- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `POST /auth/refresh-token`
- `GET/POST /doctors`, `PATCH /doctors/reorder`, `GET/PUT/DELETE /doctors/:id`
- `GET/POST /services`, `GET/PUT/DELETE /services/:id`
- `GET/POST /appointments`, `PATCH/DELETE /appointments/:id`
- `GET/POST /blog`, `DELETE /blog/:id`
- `GET/POST /contact`, `PATCH/DELETE /contact/:id`
- `GET/POST /notices`, `PUT/DELETE /notices/:id`
- `GET/POST /hero-slides`, `PUT/DELETE /hero-slides/:id`
- `GET/POST /daily-lists`, `DELETE /daily-lists/:id`
- `GET/PUT /ai-config`, `POST /chat`
- `GET/PUT/DELETE /social/status`, `GET /social/facebook/connect`, `GET /social/facebook/callback`
- `GET/POST /webhooks/facebook`, `GET/POST /webhooks/whatsapp`
- `GET/POST/DELETE /upload`
- `POST /seed`

## Deployment (Vercel)
- Deploy `server/` as a separate Vercel project (uses `server/vercel.json` -> `server/api/index.ts`). Set `MONGO_URI_PROD`, `CLIENT_URL`, `SERVER_URL`, `JWT_*`, `ADMIN_*`, `CLOUDINARY_*`, `BULKSMSBD_*`, `GEMINI_*`, and Meta variables in Vercel Environment Variables.
- Deploy `frontend/` as a separate Vercel project (uses `frontend/vercel.json` SPA rewrites). Set `VITE_API_BASE_URL=https://<your-server-domain>/api/v1`.
