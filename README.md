# LogLens

Structured log ingestion, filtering, and incident triage platform built with **TypeScript**, **Node.js / Express**, **PostgreSQL (Prisma)**, **Zod**, **Redis rate limiting**, and **Prometheus / Grafana** observability.

- **Live App (Vercel):** https://log-lens-umber.vercel.app/
- **Live API (Render):** https://loglens-api-rzor.onrender.com/api/health
- **Metrics Endpoint:** https://loglens-api-rzor.onrender.com/metrics

---

## Live Demo & Guest Access

Evaluators and recruiters can test every workflow immediately with zero setup:

1. **Instant Sign-In (`/`):**
   - Click **Continue as Guest SRE** (`POST /api/auth/guest`) for 1-click access as `guest@loglens.dev`, **or**
   - Click **Sign In** with the pre-filled demo user (`demo@loglens.dev` / `LogLensDemo!23`), **or**
   - Switch to **Create Account** to register a new PostgreSQL-backed user (`scrypt` hashed password + HS256 JWT).
2. **Sample Workspace (`/`):** Click **Load Sample Workspace** (`POST /api/demo/seed`) to seed realistic microservice logs (`checkout-service`, `auth-gateway`, `billing-worker`, `inventory-db`) and 3 linked `P1`–`P3` incidents.
3. **Pre-filled Ingestion (`/ingest`):** Use pre-filled presets (*Checkout 504 Timeout*, *Auth Clock Skew*, *Order Confirmed*) or click **Send 5x Burst** to observe live `X-RateLimit-Remaining` headers decrementing.
4. **Logs Explorer (`/logs`):** Filter by service name, severity level, search substring, and ISO time range; click any row to inspect structured JSON `context` or link/create an incident.
5. **Incident Triage (`/incidents`):** Pre-filled **Fill Sample Input** button, severity/status filters, 1-click workflow transitions (`OPEN` → `INVESTIGATING` → `RESOLVED`), and investigation notes.
6. **Observability (`/observability`):** Live PostgreSQL/Redis health probes and filterable Prometheus `/metrics` series.

*(Note: The Render free tier sleeps after 15 minutes of inactivity, so the first request after idle may take ~30–50s to wake up.)*

---

## Architecture

```mermaid
flowchart LR
  User["Browser (Guest / Engineer)"] -->|HTTPS / Axios + JWT| Web["React + Vite + Tailwind (Vercel)"]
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

### Ingestion & Incident Workflow

```mermaid
sequenceDiagram
  participant Client as Service / Web UI
  participant API as Express API
  participant Redis as Upstash Redis
  participant DB as Neon PostgreSQL (Prisma)

  Client->>API: POST /api/logs (JSON)
  API->>Redis: INCR loglens:rl:ingest:<ip>
  alt Rate limit exceeded
    Redis-->>API: count > max
    API-->>Client: 429 Too Many Requests + Retry-After
  else Allowed
    API->>API: Zod validate createLogSchema
    API->>DB: INSERT LogEvent
    API-->>Client: 201 Created + X-RateLimit-Remaining
  end

  Client->>API: GET /api/logs?serviceName=...&level=ERROR&search=...
  API->>DB: Indexed filter + pagination
  API-->>Client: Log events + linked incident summary

  Client->>API: PATCH /api/logs/:id { incidentId }
  API->>DB: Link LogEvent -> Incident
  Client->>API: PATCH /api/incidents/:id { status: "INVESTIGATING" | "RESOLVED" }
  API->>DB: Update incident workflow
```

---

## Tech Stack

| Layer | Implementation |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js 20+, Express.js, TypeScript, Zod, built-in `node:crypto` (`scrypt` + HS256 JWT) |
| Database | PostgreSQL + Prisma ORM (indexed on `[serviceName, level]`, `[timestamp]`, `[incidentId]`) |
| Rate Limiting | Redis (`ioredis` fixed-window limiter with automatic in-memory fallback when `REDIS_URL` is unset) |
| Observability | `GET /api/health` (DB + Redis probes), JSON logs, Prometheus `/metrics`, provisioned Grafana dashboard |
| Testing & CI/CD | Vitest (`25` unit + HTTP integration tests), Docker, GitHub Actions, Trivy `CRITICAL` filesystem scan |

---

## Local Setup

### 1. Start PostgreSQL, Redis, Prometheus & Grafana

```bash
docker compose up -d postgres redis prometheus grafana
```

- **Grafana:** `http://localhost:3001` (`admin` / `admin`) — auto-provisioned from `observability/grafana/dashboards/loglens.json`
- **Prometheus:** `http://localhost:9090` — scrapes `host.docker.internal:3000/metrics`

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run dev
```

- API: `http://localhost:3000` · Health: `GET /api/health` · Metrics: `GET /metrics`
- Run tests: `cd backend && npm test`

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

- UI: `http://localhost:5173` (Vite proxies `/api` and `/metrics` to `http://localhost:3000` when `VITE_API_URL` is empty)

### 4. Docker (Backend Container)

```bash
docker build -t loglens-api ./backend
docker run -p 3000:3000 --env-file ./backend/.env loglens-api
```

---

## API Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create user (`name`, `email`, `password`) with `scrypt` hash & JWT |
| `POST` | `/api/auth/login` | Authenticate user (auto-provisions `demo@loglens.dev` on empty DB) |
| `POST` | `/api/auth/guest` | Issue instant `Guest SRE` (`guest@loglens.dev`) demo session |
| `GET` | `/api/auth/me` | Verify Bearer JWT and return user profile |
| `GET` | `/api/health` | PostgreSQL (`SELECT 1`), Redis (`PING`), uptime, and rate-limit mode |
| `GET` | `/metrics` | Prometheus text exposition (`loglens_*` + Node runtime metrics) |
| `GET` | `/api/stats` | Aggregated log counts by level, active services, and recent incidents |
| `POST` | `/api/demo/seed` | Seed sample incidents and microservice logs for demo |
| `POST` | `/api/logs` | Ingest structured log (Zod-validated, rate-limited, optional `x-api-key`) |
| `GET` | `/api/logs` | Filter logs (`serviceName`, `level`, `search`, `from`, `to`, `incidentId`, `page`, `pageSize`) |
| `PATCH` | `/api/logs/:id` | Link or unlink a log event (`{ "incidentId": "<id>" \| null }`) |
| `GET` | `/api/incidents` | List incidents (`serviceName`, `status`, `severity`) with linked log counts |
| `POST` | `/api/incidents` | Create incident (`title`, `serviceName`, `severity`, optional `status`) |
| `GET` | `/api/incidents/:id` | Get incident details and chronological linked logs |
| `PATCH` | `/api/incidents/:id` | Update `status`, `severity`, `title`, or investigation `summary` |

```bash
curl -X POST https://loglens-api-rzor.onrender.com/api/logs \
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

## Observability & CI/CD

- **Prometheus Metrics (`GET /metrics`):** `loglens_http_requests_total`, `loglens_http_request_duration_seconds`, `loglens_log_ingest_total`, `loglens_incidents_created_total`, `loglens_rate_limit_hits_total`, plus default Node.js process metrics.
- **Grafana (`observability/`):** Provisioned datasource + 4-panel dashboard (HTTP request rate, p95 request latency, ingested logs/hour by level, rate-limit hits).
- **Structured Logging (`backend/src/logger.ts`):** JSON stdout/stderr logs with `ts`, `level`, `service`, `method`, `path`, `status`, and `ms`.
- **GitHub Actions (`.github/workflows/ci.yml`):** Runs `npm test` (`25` Vitest tests) and `tsc` on `backend/`, `tsc --noEmit` and `vite build` on `frontend/`, plus an `aquasecurity/trivy-action` `CRITICAL` vulnerability scan.

---

## Repository Structure

```text
backend/         Express API, Prisma schema & migrations, Zod schemas, Redis limiter, Vitest tests, Dockerfile
frontend/        React + TypeScript + Vite + Tailwind CSS + Axios workbench UI, vercel.json
observability/   Prometheus scrape config & provisioned Grafana dashboard
.github/         GitHub Actions CI + Trivy security workflow
docker-compose.yml
render.yaml
```
