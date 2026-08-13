# Zoho Catalyst Deployment Flow Chart

## The Complete Picture

```
YOUR CODE (GitHub)
├─ frontend/
│  ├─ package.json
│  └─ vite.config.ts
│
└─ backend/
   ├─ package.json
   └─ prisma/schema.prisma

              ↓
              
         git push origin main

              ↓

┌─────────────────────────────────────────────────────────────┐
│           ZOHO CATALYST DEPLOYMENT PROCESS                  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ STEP 1: DATABASE CREATION                             │  │
│  │ ─────────────────────────────────────                 │  │
│  │ Location: Services → Database → Add Database          │  │
│  │                                                        │  │
│  │ [Choose PostgreSQL]                                    │  │
│  │       ↓                                                 │  │
│  │ [Create]                                               │  │
│  │       ↓                                                 │  │
│  │ ⏱️  2-5 minutes                                        │  │
│  │       ↓                                                 │  │
│  │ 📋 Copy Connection String:                            │  │
│  │    postgresql://admin:pass@host:5432/dbname           │  │
│  │                                                        │  │
│  │    SAVE THIS AS: DATABASE_URL                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ STEP 2: FRONTEND DEPLOYMENT (Slate)                   │  │
│  │ ─────────────────────────────────────────             │  │
│  │ Location: Slate → Create Deployment                  │  │
│  │                                                        │  │
│  │ [Framework: React + Vite]                              │  │
│  │ [Root Path: frontend]                                  │  │
│  │ [Repository: Yamuna-b/LogBeacon]                       │  │
│  │ [Branch: main]                                         │  │
│  │ [✓ Enable Auto Deploy]                                │  │
│  │       ↓                                                 │  │
│  │ [Create Deployment]                                    │  │
│  │       ↓                                                 │  │
│  │ ⏱️  3-5 minutes                                        │  │
│  │       ↓                                                 │  │
│  │ 📋 Copy Frontend URL:                                 │  │
│  │    https://logbeacon-web-production-abc123.xyz        │  │
│  │                                                        │  │
│  │    SAVE THIS AS: FRONTEND_ORIGIN (for backend)        │  │
│  │    SAVE THIS AS: Frontend URL (for verification)      │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ STEP 3: BACKEND DEPLOYMENT (Services)                 │  │
│  │ ─────────────────────────────────────                 │  │
│  │ Location: Services → Create Service                   │  │
│  │                                                        │  │
│  │ [Runtime: Node.js 20+]                                 │  │
│  │ [Source Path: backend]                                 │  │
│  │ [Build: npm install && npm run build]                 │  │
│  │ [Start: npx prisma migrate deploy && npm start]        │  │
│  │ [Repository: Yamuna-b/LogBeacon]                       │  │
│  │ [Branch: main]                                         │  │
│  │ [✓ Enable Auto Deploy]                                │  │
│  │       ↓                                                 │  │
│  │ [Create Service]                                       │  │
│  │       ↓                                                 │  │
│  │ ⏱️  3-5 minutes                                        │  │
│  │       ↓                                                 │  │
│  │ 📋 Copy Backend URL:                                  │  │
│  │    https://logbeacon-api-production-xyz789.abc        │  │
│  │                                                        │  │
│  │    SAVE THIS AS: VITE_API_URL (for frontend)          │  │
│  │    + add /api at end:                                  │  │
│  │    https://logbeacon-api-production-xyz789.abc/api    │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└─────────────────────────────────────────────────────────────┘

              ↓

┌─────────────────────────────────────────────────────────────┐
│        ENVIRONMENT VARIABLES CONFIGURATION (Step 4)         │
│                                                              │
│  🔹 BACKEND SERVICE (logbeacon-api)                        │
│  ──────────────────────────────────────                    │
│  Location: Services → logbeacon-api → Configuration       │
│            → Environment Variables                         │
│                                                             │
│  Add 4 variables:                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name:  DATABASE_URL                                 │   │
│  │ Value: postgresql://admin:pass@host:5432/dbname    │   │
│  │        (from STEP 1)                                │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name:  FRONTEND_ORIGIN                              │   │
│  │ Value: https://logbeacon-web-production-abc123.xyz  │   │
│  │        (from STEP 2)                                │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name:  NODE_ENV                                     │   │
│  │ Value: production                                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name:  OPENAI_API_KEY (optional)                    │   │
│  │ Value: sk-proj-xxxxx                                │   │
│  │        (only if you have AI features)               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  After each: [Save] → After all 4: [Redeploy]             │
│                                                             │
│  ✓ FRONTEND SERVICE (logbeacon-web)                       │
│  ─────────────────────────────────────                    │
│  Location: Slate → logbeacon-web → Configuration         │
│            → Environment Variables                        │
│                                                             │
│  Add 1 variable:                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Name:  VITE_API_URL                                 │   │
│  │ Value: https://logbeacon-api-production-xyz789.abc  │   │
│  │        /api                                          │   │
│  │        (from STEP 3, with /api appended)            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  After: [Save] → [Redeploy]                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘

              ↓

┌─────────────────────────────────────────────────────────────┐
│              VERIFICATION (Step 5)                          │
│                                                              │
│  1. Health Check:                                            │
│     Visit: https://logbeacon-api-production-xyz789.abc/api   │
│            /health                                          │
│     Expected: { "ok": true, "service": "logbeacon" }        │
│                                                              │
│  2. Frontend Visit:                                          │
│     Visit: https://logbeacon-web-production-abc123.xyz      │
│     Expected: React app loads, no errors in console         │
│                                                              │
│  3. API Connectivity:                                        │
│     Open DevTools → Network tab → Use app                   │
│     Expected: API calls go to backend URL                   │
│               (https://logbeacon-api-...../api/...)         │
│                                                              │
│  ✅ ALL THREE WORKING = SUCCESS!                           │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Key URLs You'll See

```
┌─────────────────────────────────────────────────────┐
│  THREE Different URLs                              │
├─────────────────────────────────────────────────────┤
│                                                     │
│  1️⃣  Database URL (DATABASE_URL env var)            │
│     Format: postgresql://user:pass@host:port/db   │
│     Example: postgresql://admin:myPass123@...    │
│     Used By: Backend Node.js code                 │
│                                                     │
│  2️⃣  Frontend URL (FRONTEND_ORIGIN env var)        │
│     Format: https://logbeacon-web-production-...  │
│     Example: https://logbeacon-web-production-    │
│              abc123xyz.catalyst.zoho.com          │
│     Used By: Backend for CORS checking            │
│              Frontend for self-reference           │
│                                                     │
│  3️⃣  Backend URL (VITE_API_URL env var)            │
│     Format: https://logbeacon-api-production-.../api│
│     Example: https://logbeacon-api-production-    │
│              xyz789.catalyst.zoho.com/api         │
│     Used By: Frontend React code for API calls    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## Where Each Variable Gets Set

```
┌─────────────────────────────────────────────────────┐
│  DATABASE_URL                                      │
├─────────────────────────────────────────────────────┤
│  Obtained From: Database creation step (Step 1)   │
│  Set In:        Services → logbeacon-api          │
│  Used By:       Backend Node.js (process.env)     │
│  Accessed In:   backend/src/prisma.ts             │
│  Value:         postgresql://admin:pass@...       │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  FRONTEND_ORIGIN                                   │
├─────────────────────────────────────────────────────┤
│  Obtained From: Slate deployment (Step 2)         │
│  Set In:        Services → logbeacon-api          │
│  Used By:       Backend Express (cors.origin)    │
│  Accessed In:   backend/src/index.ts              │
│  Value:         https://logbeacon-web-...         │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  VITE_API_URL                                      │
├─────────────────────────────────────────────────────┤
│  Obtained From: Backend service (Step 3) + /api   │
│  Set In:        Slate → logbeacon-web             │
│  Used By:       Frontend React (fetch/axios)     │
│  Accessed In:   frontend/src/api.ts               │
│  Value:         https://logbeacon-api-.../api     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  NODE_ENV                                          │
├─────────────────────────────────────────────────────┤
│  Obtained From: User sets manually                 │
│  Set In:        Services → logbeacon-api          │
│  Used By:       Backend for config decisions      │
│  Value:         production (for Zoho)             │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  OPENAI_API_KEY (Optional)                         │
├─────────────────────────────────────────────────────┤
│  Obtained From: Your OpenAI account                │
│  Set In:        Services → logbeacon-api          │
│  Used By:       Backend AI features               │
│  Value:         sk-proj-xxxxx                     │
│  Required:      Only if using AI features         │
└─────────────────────────────────────────────────────┘
```

---

## IMPORTANT: The "DATABASE_URL First Step" Clarification

❌ **WRONG:**
"In Slate 'Create Deployment', where do I set DATABASE_URL?"
→ You DON'T set it there. Slate is frontend only.

✅ **CORRECT:**
1. First: Create database (Step 1) → Get connection string
2. Then: Deploy frontend (Step 2) via Slate
3. Then: Deploy backend (Step 3) via Services
4. Then: Set DATABASE_URL in Services → logbeacon-api → Env Vars

The "first step" for DATABASE_URL is creating the database, NOT clicking "Create Deployment" in Slate.

