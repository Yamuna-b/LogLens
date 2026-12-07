# LogLens

Structured log ingestion, filtering, and incident triage platform built with TypeScript, Express, PostgreSQL (Prisma), Redis rate limiting, and Prometheus/Grafana observability.

---

## Architecture

```mermaid
flowchart LR
  User["Browser (Guest SRE)"] -->|HTTPS / Axios| Web["React + Vite + Tailwind (Vercel)"]
  Web -->|REST + JSON| API["Express + TypeScript API (Render)"]

  subgraph Middleware["API Pipeline"]
    RL["Redis Rate Limiter (ioredis)"]
    ZOD["Zod Schema Validation"]
    LOG["Structured JSON Logger"]
    PROM["prom-client (/metrics)"]
  end

  API --> RL
  API --> ZOD
  API --> LOG
  API --> PROM

  API -->|Prisma ORM| PG[("PostgreSQL (Neon)")]
  RL -->|INCR + EXPIRE| RD[("Redis (Upstash)")]
  PROM -->|15s scrape| PromSrv["Prometheus"] --> Graf["Grafana Dashboard"]
  CI["GitHub Actions (Vitest + tsc + Trivy)"] -.-> API
  CI -.-> Web
```

### Request & Incident Triage Flow

```mermaid
sequenceDiagram
  participant Client as Service / Guest UI
  participant API as Express API
  participant Redis as Redis Limiter
  participant DB as PostgreSQL (Prisma)

  Client->>API: POST /api/logs (JSON payload)
  API->>Redis: INCR loglens:rl:ingest:<ip>
  alt Over limit
    Redis-->>API: count > max
    API-->>Client: 429 Too Many Requests + Retry-After
  else Allowed
    API->>API: Zod validate createLogSchema
    API->>DB: INSERT LogEvent
    API-->>Client: 201 Created + X-RateLimit-Remaining
  end

  Client->>API: GET /api/logs?serviceName=...&level=ERROR&search=...
  API->>DB: Filtered & paginated query (indexed)
  API-->>Client: Paginated logs + linked incident refs

  Client->>API: PATCH /api/logs/:id { incidentId }
  API->>DB: Link LogEvent -> Incident
  Client->>API: PATCH /api/incidents/:id { status: "INVESTIGATING" | "RESOLVED" }
  API->>DB: Update incident lifecycle
```

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js 20+, Express.js, TypeScript, Zod |
| Database | PostgreSQL + Prisma ORM (indexed on `serviceName`, `level`, `timestamp`, `incidentId`) |
| Rate Limiting | Redis (`ioredis` fixed-window counter with automatic in-memory fallback) |
| Observability | `GET /api/health` (DB + Redis probes), structured JSON logs, `prom-client` `/metrics`, Prometheus + Grafana |
| Testing & CI | Vitest (schema, rate-limit, and HTTP integration tests), GitHub Actions, Trivy vulnerability scan |

---

## Guest Demo & Pre-Filled Sample Inputs

Evaluators can either register a new account, sign in with pre-filled demo credentials, or enter in 1 click as a Guest:

1. **Sign In / Create Account / Guest Sign In (`/`)** —
   - **Pre-filled Demo User:** `demo@loglens.dev` / `LogLensDemo!23` (auto-provisioned in PostgreSQL on first login)
   - **Create Account:** Register any email/password (`scrypt` hashed + HS256 JWT)
   - **Continue as Guest SRE:** 1-click guest session (`POST /api/auth/guest`)
2. **Sample Workspace (`/`)** — Click **Load Sample Workspace** (`POST /api/demo/seed`) to populate realistic microservice logs (`checkout-service`, `auth-gateway`, `billing-worker`, `inventory-db`) and 3 linked `P1`–`P3` incidents.
3. **Pre-filled Ingest Form (`/ingest`)** — Includes ready-to-send presets (*Checkout 504 Timeout*, *Auth Clock Skew*, *Order Confirmed*) plus a **Send 5x Burst** button to watch `X-RateLimit-Remaining` decrement in real time.
4. **Logs Explorer (`/logs`)** — Filter by level chips, exact service name, substring search, and ISO time range; click any row to inspect structured JSON `context` or create/link an incident.
5. **Incident Triage (`/incidents`)** — Includes a **Fill Sample Input** button and 1-click workflow transitions (`OPEN` → `INVESTIGATING` → `RESOLVED`).
6. **Observability (`/observability`)** — Inspects live `/api/health` probes and filters raw Prometheus series from `/api/metrics`.

---

## Local Setup

### 1. Start Infrastructure (PostgreSQL, Redis, Prometheus, Grafana)

```bash
docker compose up -d postgres redis prometheus grafana
```

- Grafana: `http://localhost:3001` (`admin` / `admin`) — provisioned dashboard at `observability/grafana/dashboards/loglens.json`
- Prometheus: `http://localhost:9090` — scrapes `host.docker.internal:3000/metrics`

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run dev
```

- API: `http://localhost:3000`
- Health: `GET /api/health`
- Metrics: `GET /metrics`
- Run tests: `cd backend && npm test`

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- UI: `http://localhost:5173` (Vite proxies `/api` and `/metrics` to `http://localhost:3000` when `VITE_API_URL` is empty)

### 4. Docker Backend Build

```bash
docker build -t loglens-api ./backend
docker run -p 3000:3000 --env-file ./backend/.env loglens-api
```

---

## API Reference

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create user (`name`, `email`, `password`) with scrypt hash & JWT |
| `POST` | `/api/auth/login` | Sign in and receive JWT (supports pre-filled `demo@loglens.dev`) |
| `POST` | `/api/auth/guest` | Issue instant `Guest SRE` demo session token |
| `GET` | `/api/auth/me` | Verify Bearer token and return current user profile |
| `GET` | `/api/health` | PostgreSQL (`SELECT 1`), Redis (`PING`), uptime, and rate-limit mode |
| `GET` | `/metrics` | Prometheus text exposition (`loglens_*` + Node runtime metrics) |
| `GET` | `/api/stats` | Aggregated log counts by level, active services, and recent incidents |
| `POST` | `/api/demo/seed` | Seeds realistic sample incidents and logs for guest evaluation |
| `POST` | `/api/logs` | Ingest structured log event (Zod-validated, rate-limited, optional `x-api-key`) |
| `GET` | `/api/logs` | Query logs (`serviceName`, `level`, `search`, `from`, `to`, `incidentId`, `page`, `pageSize`) |
| `PATCH` | `/api/logs/:id` | Link or unlink a log event (`{ "incidentId": "<id>" \| null }`) |
| `GET` | `/api/incidents` | List incidents (`serviceName`, `status`, `severity`) with linked log counts |
| `POST` | `/api/incidents` | Create incident (`title`, `serviceName`, `severity`, optional `status`) |
| `GET` | `/api/incidents/:id` | Fetch incident details and chronological linked logs |
| `PATCH` | `/api/incidents/:id` | Update `status`, `severity`, `title`, or investigation `summary` |

**Sample Ingest Request:**

```bash
curl -X POST http://localhost:3000/api/logs \
  -H "Content-Type: application/json" \
  -d '{
    "serviceName": "checkout-service",
    "level": "ERROR",
    "message": "Payment gateway timeout after 12000ms",
    "timestamp": "2026-04-01T10:15:00.000Z",
    "context": { "requestId": "req_demo_01", "region": "us-east-1" }
  }'
```

---

## Production Deployment

| Component | Platform | Key Configuration |
| --- | --- | --- |
| Database | Neon / Supabase / Render PostgreSQL | Set `DATABASE_URL` |
| Redis | Upstash / Render Redis | Set `REDIS_URL` (`rediss://...` for Upstash TLS) |
| Backend | Render (`render.yaml`) | Root: `backend` · Build: `npm install --include=dev && npm run build` · Start: `npx prisma migrate deploy && npm start` · Health: `/api/health` |
| Frontend | Vercel (`frontend/vercel.json`) | Root: `frontend` · Build: `npm run build` · Output: `dist` · Env: `VITE_API_URL=https://your-api.onrender.com` |
| CI/CD | GitHub Actions (`.github/workflows/ci.yml`) | Runs backend Vitest + `tsc`, frontend `tsc` + Vite build, and Trivy `CRITICAL` filesystem scan |
