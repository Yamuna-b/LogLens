# Where to Set DATABASE_URL - Quick Answer

## ❓ Your Question
> "where to get [DATABASE_URL, FRONTEND_ORIGIN, VITE_API_URL] and put where?"
> "in first step for database url.... in slate zoho catalyst"

## ✅ Direct Answer

**DATABASE_URL is NOT set in "Create Deployment" (Slate) screen.**

Zoho Catalyst has **different sections**:
- **Slate** = Frontend deployment only ← You saw this
- **Services** = Backend deployment ← Database URL goes HERE
- **Database** = Database service ← Where you CREATE the database

---

## The Correct Order

### STEP 1: CREATE DATABASE (Get DATABASE_URL)
```
Zoho Catalyst Console
    ↓
Services → Database (or Services → Databases)
    ↓
Add Database
    ↓
Choose PostgreSQL / MySQL
    ↓
CREATE → Wait for provisioning
    ↓
Zoho shows connection details:
    
    postgresql://admin:GeneratedPassword@host:5432/dbname
    
    This entire string = DATABASE_URL ← COPY THIS
```

### STEP 2: DEPLOY FRONTEND (Get Frontend URL)
```
Zoho Catalyst Console
    ↓
Slate (left sidebar)  ← This is what you saw
    ↓
Create Deployment
    ↓
Framework: React + Vite
Root Path: frontend
    ↓
CREATE → Wait 3-5 minutes
    ↓
Zoho shows: https://logbeacon-web-production-abc123.catalyst.zoho.com
           ← COPY THIS (for FRONTEND_ORIGIN in backend)
```

### STEP 3: DEPLOY BACKEND (Get Backend URL)
```
Zoho Catalyst Console
    ↓
Services (left sidebar)  ← Different from Slate!
    ↓
Create Service
    ↓
Runtime: Node.js 20+
Source Path: backend
Build: npm install && npm run build
Start: npx prisma migrate deploy && npm start
    ↓
CREATE → Wait 3-5 minutes
    ↓
Zoho shows: https://logbeacon-api-production-xyz789.catalyst.zoho.com
           ← COPY THIS (for VITE_API_URL in frontend)
```

### STEP 4: SET ENVIRONMENT VARIABLES
```
Now you have three URLs/strings:

DATABASE_URL        = postgresql://admin:pass@host:5432/logbeacon
FRONTEND_ORIGIN     = https://logbeacon-web-production-abc123.catalyst.zoho.com
VITE_API_URL        = https://logbeacon-api-production-xyz789.catalyst.zoho.com/api
```

**Where to put DATABASE_URL:**
```
Zoho Catalyst Console
    ↓
Services (left sidebar)
    ↓
Click logbeacon-api
    ↓
Configuration tab
    ↓
Environment Variables
    ↓
+ Add Variable
    Name:  DATABASE_URL
    Value: postgresql://admin:pass@host:5432/logbeacon
    [Save]
    ↓
[Redeploy]
```

**Where to put FRONTEND_ORIGIN:**
```
Same place as DATABASE_URL:
Services → logbeacon-api → Configuration → Environment Variables
    ↓
+ Add Variable
    Name:  FRONTEND_ORIGIN
    Value: https://logbeacon-web-production-abc123.catalyst.zoho.com
    [Save]
    ↓
[Redeploy]
```

**Where to put VITE_API_URL:**
```
Zoho Catalyst Console
    ↓
Slate (left sidebar)
    ↓
Click logbeacon-web
    ↓
Configuration tab
    ↓
Environment Variables
    ↓
+ Add Variable
    Name:  VITE_API_URL
    Value: https://logbeacon-api-production-xyz789.catalyst.zoho.com/api
    [Save]
    ↓
[Redeploy]
```

---

## Visual Summary

```
┌─────────────────────────────────────┐
│    ZOHO CATALYST CONSOLE            │
├─────────────────────────────────────┤
│                                     │
│  Services → Database                │ ← CREATE DATABASE
│     ↓                               │    Get: DATABASE_URL
│                                     │
│  Slate                              │ ← DEPLOY FRONTEND
│     ↓                               │    Get: Frontend URL
│     logbeacon-web deployment        │
│     Configuration → Env Vars        │ ← SET VITE_API_URL
│                                     │
│  Services                           │ ← DEPLOY BACKEND
│     ↓                               │    Get: Backend URL
│     logbeacon-api service           │
│     Configuration → Env Vars        │ ← SET DATABASE_URL
│                                     │    SET FRONTEND_ORIGIN
│                                     │
└─────────────────────────────────────┘
```

---

## The Three Locations

| What | Where in Zoho |
|-----|---------------|
| DATABASE_URL | Services → logbeacon-api → Configuration → Environment Variables |
| FRONTEND_ORIGIN | Services → logbeacon-api → Configuration → Environment Variables |
| NODE_ENV | Services → logbeacon-api → Configuration → Environment Variables |
| OPENAI_API_KEY | Services → logbeacon-api → Configuration → Environment Variables |
| VITE_API_URL | Slate → logbeacon-web → Configuration → Environment Variables |

---

## Key Differences to Remember

```
❌ SLATE (what you saw in Create Deployment screen)
   - Frontend hosting only
   - No backend
   - No database
   - Static files from dist/ folder

✅ SERVICES (separate section)
   - Backend API hosting
   - Runs your Node.js Express code
   - Connects to database
   - Environment variables set here for backend

✅ DATABASE (separate section)
   - Creates PostgreSQL / MySQL
   - Provides connection string (DATABASE_URL)
```

---

## Quick Checklist

- [ ] Step 1: Database → Create → Copy connection string (DATABASE_URL)
- [ ] Step 2: Slate → Create Frontend Deployment → Copy frontend URL
- [ ] Step 3: Services → Create Backend Service → Copy backend URL  
- [ ] Step 4A: Services → logbeacon-api → Add DATABASE_URL variable
- [ ] Step 4B: Services → logbeacon-api → Add FRONTEND_ORIGIN variable
- [ ] Step 4C: Services → logbeacon-api → Add NODE_ENV = production
- [ ] Step 4D: Slate → logbeacon-web → Add VITE_API_URL variable
- [ ] Step 5: Redeploy both services
- [ ] Step 6: Test by visiting frontend URL, check network calls

---

## TL;DR

**"Where to set DATABASE_URL"**

→ Not in Slate Create Deployment (that's frontend only)
→ In Services → logbeacon-api → Configuration → Environment Variables
→ After you've created the database and got the connection string
→ Then redeploy the backend service

