# LogBeacon – A Guiding Light for Your Logs & Incidents

LogBeacon centralizes microservice logs, groups them into incidents, and uses optional AI summaries to debug faster.

## Stack

React (Vite) · Express (TypeScript) · PostgreSQL · Prisma · OpenAI (optional)

## Quick start (local)

1. **Database**

   ```bash
   Start PostgreSQL (install locally, or use a free hosted Postgres like Neon).
   ```

   Or use any Postgres URL (e.g. Neon).

2. **Backend**

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npx prisma migrate deploy
   npm run dev
   ```

   API: `http://localhost:3000` · Health: `GET /api/health`

3. **Frontend**

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   UI: `http://localhost:5173` (Vite proxies `/api` to the backend when `VITE_API_URL` is empty.)

## Using the app

1. **Send log** — submit a sample event, or `POST /api/logs` from any client.
2. **Incidents** — create an incident.
3. **Logs** — search/filter; use the row dropdown to link logs to an incident.
4. **Incident detail** — update status; **Summarize with AI** needs `OPENAI_API_KEY` on the server.

## API

| Method | Path |
|--------|------|
| POST | `/api/logs` |
| GET | `/api/logs` — `serviceName`, `level`, `from`, `to`, `search` (message), `page`, `pageSize` |
| PATCH | `/api/logs/:id` — body `{ "incidentId": "<id>" \| null }` |
| GET | `/api/incidents` |
| GET | `/api/incidents/:id` |
| POST | `/api/incidents` |
| PATCH | `/api/incidents/:id` |
| POST | `/api/incidents/:id/summarize` |

## Deploy

- **Frontend (Vercel):** root `frontend/`, build `npm run build`, output `dist/`, set env `VITE_API_URL=https://your-api.onrender.com`.
- **Backend (Render/Railway):** root `backend/`, set `DATABASE_URL`, `FRONTEND_ORIGIN` (your Vercel URL), optional `OPENAI_API_KEY`. Start: `npx prisma migrate deploy && npm start` after `npm run build`. See `backend/render.yaml` as a reference.

## Repo layout

```
backend/   Express + Prisma
frontend/  Vite + React
```
