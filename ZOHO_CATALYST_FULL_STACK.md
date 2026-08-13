# Zoho Catalyst Full-Stack Setup: CORRECTED

## Important: Zoho Catalyst Has TWO Different Services

❌ **What you saw (Slate):**
```
App Name
Deployment Name
Repository
Branch
Framework: Static / React + Vite / etc.
Root Path
```

This is **Slate** → Frontend hosting ONLY (no backend, no database)

✅ **What LogBeacon needs:**
- **Slate** → Frontend (React + Vite)
- **Functions/Backend Services** → Backend API (Node.js Express)

---

## Step-by-Step: Full LogBeacon Setup in Zoho Catalyst

### Phase 1: Frontend Deployment (Slate)

#### 1A. Create Frontend Deployment
```
Go to: https://console.catalyst.zoho.com/
    ↓
Select your Project
    ↓
Click "Slate" in left sidebar
    ↓
Click "Create Deployment"
    ↓
Fill form:
    App Name:        LogBeacon-Web
    Deployment Name: logbeacon-web-production
    Repository:      Yamuna-b/LogBeacon
    Branch:          main
    Framework:       React + Vite  ← SELECT THIS
    Root Path:       frontend       ← Frontend folder
    
    ✓ Enable Auto Deploy (checkbox)
    
    [Create Deployment]
```

Zoho will:
1. Build your React app
2. Assign URL: `https://logbeacon-web-production-abc123.catalyst.zoho.com`
3. Start serving your frontend

---

### Phase 2: Backend Setup (Different from Slate)

#### 2A. Set Up Backend Service in Zoho

You need to use **Functions** or **Services**, NOT Slate!

Go to: Zoho Catalyst → Your Project → Click "Functions" or "Services"
```
This is where your Node.js/Express backend will run.
```

However, the exact UI depends on your Zoho Catalyst tier.

**For backend deployment, you have options:**

**Option 1: Use catalyst.yaml (Full-Stack)**
```
If your catalyst.yaml is configured correctly (which we created),
Zoho should auto-detect and deploy both:
- Frontend (from frontend/ folder)
- Backend (from backend/ folder)

Just push to main and Zoho handles both!
```

**Option 2: Manual Backend Setup (If catalyst.yaml doesn't work)**
```
Go to: Zoho Catalyst Console → Services/Functions
Create a new service:
    Service Name:    logbeacon-api
    Runtime:         Node.js 20
    Repository:      Yamuna-b/LogBeacon
    Branch:          main
    Source Path:     backend/
    Build Command:   npm install && npm run build
    Start Command:   npx prisma migrate deploy && npm start
```

---

### Phase 3: Database Setup

#### 3A. Create Database in Zoho Catalyst

Zoho Catalyst has managed databases. Here's how:

```
Go to: Zoho Catalyst Console → Services → Database
    ↓
Click "Add Database"
    ↓
Choose:
    Database Type:  PostgreSQL  (or MySQL)
    Plan:          Free tier (if available)
    Region:        Closest to you
    
    [Create]
    ↓
Wait for provisioning (2-5 minutes)
    ↓
Zoho shows connection details:
    Host:           pg-prod.catalyst.zoho.com
    Port:           5432
    Username:       admin
    Password:       (generated, copy it!)
    Database:       logbeacon
    ↓
Connection String = DATABASE_URL
    postgresql://admin:GeneratedPassword@pg-prod.catalyst.zoho.com:5432/logbeacon
```

OR use **external database** if Zoho doesn't offer database service:
```
Option: AWS RDS, Azure Database, DigitalOcean Managed DB, etc.
Format: postgresql://user:pass@external-host:5432/dbname
```

---

### Phase 4: Environment Variables Setup

#### 4A. Set Variables for Frontend (Slate)

```
Go to: Zoho Catalyst Console → Slate → Your Deployment (logbeacon-web)
    ↓
Click "Configuration" tab → "Environment Variables"
    ↓
Add Variable:
    Name:  VITE_API_URL
    Value: https://logbeacon-api-production-xyz.catalyst.zoho.com/api
    
    [Save]
    
    [Redeploy] ← Important! Apply changes
```

#### 4B. Set Variables for Backend (Services/Functions)

```
Go to: Zoho Catalyst Console → Services → Your Service (logbeacon-api)
    ↓
Click "Configuration" → "Environment Variables"
    ↓
Add Variable 1:
    Name:  DATABASE_URL
    Value: postgresql://admin:GeneratedPassword@pg-prod.catalyst.zoho.com:5432/logbeacon
    [Save]

Add Variable 2:
    Name:  FRONTEND_ORIGIN
    Value: https://logbeacon-web-production-abc123.catalyst.zoho.com
    [Save]

Add Variable 3:
    Name:  NODE_ENV
    Value: production
    [Save]
    
    [Redeploy] ← Important! Apply changes
```

---

## Complete Flow Chart

```
┌─────────────────────────────────────────────────┐
│  YOUR CODE                                       │
│  GitHub: Yamuna-b/LogBeacon                     │
│  Branch: main                                   │
├─────────────────────────────────────────────────┤
│                                                 │
│  ├─ frontend/          (React + Vite)          │
│  │   ├─ package.json                           │
│  │   ├─ vite.config.ts                         │
│  │   └─ src/                                   │
│  │                                              │
│  └─ backend/           (Express + Prisma)      │
│      ├─ package.json                           │
│      ├─ prisma/                                │
│      └─ src/                                   │
│                                                 │
└─────────────────────────────────────────────────┘
                        ↓ git push origin main
                        
┌─────────────────────────────────────────────────┐
│  ZOHO CATALYST DEPLOYMENT                       │
├─────────────────────────────────────────────────┤
│                                                 │
│  SLATE (Frontend)                              │
│  ├─ Builds: npm run build (Vite)              │
│  ├─ Serves: React app in dist/                │
│  ├─ URL: https://logbeacon-web-...            │
│  ├─ Env Var: VITE_API_URL (backend URL)       │
│  └─ Port: 80/443 (CDN)                        │
│                                                 │
│  SERVICES/FUNCTIONS (Backend)                  │
│  ├─ Builds: npm install && npm build          │
│  ├─ Starts: npm start (Express on :3000)      │
│  ├─ URL: https://logbeacon-api-...            │
│  ├─ Env Vars:                                  │
│  │  ├─ DATABASE_URL (database connection)     │
│  │  ├─ FRONTEND_ORIGIN (frontend URL)         │
│  │  └─ NODE_ENV = production                  │
│  └─ Port: 3000                                │
│                                                 │
│  DATABASE (Managed PostgreSQL/MySQL)          │
│  ├─ Type: PostgreSQL or MySQL                 │
│  ├─ Connection: DATABASE_URL env var          │
│  └─ Connection String: postgresql://...       │
│                                                 │
└─────────────────────────────────────────────────┘
                        ↓
                        
┌─────────────────────────────────────────────────┐
│  USER BROWSER                                   │
├─────────────────────────────────────────────────┤
│                                                 │
│  1. Visits: https://logbeacon-web-...          │
│  2. Gets React app (Slate serves it)           │
│  3. React reads VITE_API_URL                   │
│  4. Frontend calls API: https://logbeacon-api..│
│  5. Backend queries database via DATABASE_URL  │
│  6. Data flows back to browser                 │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## What's Different from What You Saw

### ❌ What you saw (Slate only):
```
Create Deployment
├─ App Name
├─ Deployment Name
├─ Repository
├─ Branch
├─ Framework: Static/React/etc
└─ Root Path

→ This creates ONLY frontend hosting
→ No database, no backend API
```

### ✅ What LogBeacon needs:
```
Create TWO separate deployments:

1. Slate Deployment (Frontend):
   - Same fields as above
   - Framework: React + Vite
   - Root Path: frontend
   - Gets assigned: https://logbeacon-web-production-xxx

2. Services/Functions Deployment (Backend):
   - Different section in Zoho
   - Runtime: Node.js 20
   - Source Path: backend
   - Build & Start commands configured
   - Environment variables for DATABASE_URL, etc.
   - Gets assigned: https://logbeacon-api-production-xxx

3. Database:
   - Separate service: Zoho Database or external
   - Connection string becomes DATABASE_URL
```

---

## Quick Setup Checklist

- [ ] Push code to main branch: `git push origin main`
- [ ] Create Frontend deployment in Slate (React + Vite, frontend/ folder)
- [ ] Wait for frontend to deploy → Get URL
- [ ] Create Backend deployment in Services (Node.js, backend/ folder)
- [ ] Create Database (PostgreSQL/MySQL in Zoho or external)
- [ ] Get database connection string → DATABASE_URL
- [ ] Set environment variables:
  - Slate: `VITE_API_URL` = backend URL + /api
  - Services: `DATABASE_URL`, `FRONTEND_ORIGIN`, `NODE_ENV`
- [ ] Redeploy both services
- [ ] Test: Visit frontend URL, verify API calls work

---

## Where Each Variable Goes

| Variable | Service | Set In Zoho UI |
|----------|---------|----------------|
| `VITE_API_URL` | Frontend | Slate → Configuration → Environment Variables |
| `DATABASE_URL` | Backend | Services → Configuration → Environment Variables |
| `FRONTEND_ORIGIN` | Backend | Services → Configuration → Environment Variables |
| `NODE_ENV` | Backend | Services → Configuration → Environment Variables |
| `OPENAI_API_KEY` | Backend | Services → Configuration → Environment Variables (optional) |

---

## The Key Difference

**What you saw:** Slate alone = frontend only
**What you need:** Slate + Services + Database = full stack

Both are in Zoho Catalyst console, just different sections!

