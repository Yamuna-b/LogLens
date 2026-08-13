# LogBeacon Deployment Architecture & URL Flow

## Visual Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ZOHO CATALYST DEPLOYMENT                         │
└─────────────────────────────────────────────────────────────────────┘

USER BROWSER
    │
    │ Opens URL
    ▼
┌──────────────────────────────────────┐
│  Frontend (logbeacon-web)            │ ← VITE_API_URL (backend URL)
│  https://logbeacon-web-xxx.          │   tells frontend where to call API
│  catalyst.zoho.com                   │
│                                      │
│  React App (built with Vite)        │
│  Static files (HTML/JS/CSS)         │
└──────────────────────────────────────┘
              │
              │ API Calls
              │ axios.get(`${VITE_API_URL}/logs`)
              ▼
┌──────────────────────────────────────┐
│  Backend (logbeacon-api)             │ ← DATABASE_URL (database connection)
│  https://logbeacon-api-xxx.          │   tells backend how to reach database
│  catalyst.zoho.com                   │
│                                      │
│  Express.js Server                  │
│  Node.js Runtime                    │
│  Endpoints: /api/logs, /api/health  │
│  CORS enabled for FRONTEND_ORIGIN   │
└──────────────────────────────────────┘
              │
              │ Database Queries
              │ Prisma ORM
              ▼
┌──────────────────────────────────────┐
│  Database                            │
│  PostgreSQL or MySQL                 │
│                                      │
│  Connection: DATABASE_URL            │
│  postgres://user:pass@host:port/db   │
└──────────────────────────────────────┘
```

---

## URL Assignment Timeline

### Before Deployment
- No URLs assigned yet
- You're about to push code to Zoho Catalyst

### After First Deployment
Zoho Catalyst automatically assigns:
- Backend URL: `https://logbeacon-api-production-<random>.catalyst.zoho.com`
- Frontend URL: `https://logbeacon-web-production-<random>.catalyst.zoho.com`

### Environment Variables Setup
Now you configure:
- `DATABASE_URL` → Copy from your database
- `VITE_API_URL` → Use the Backend URL + `/api`
- `FRONTEND_ORIGIN` → Use the Frontend URL
- `NODE_ENV` → Set to `production`

### After Redeploy with Environment Variables
Everything connects:
- Browser visits Frontend URL
- Frontend gets `VITE_API_URL` from environment → calls Backend URL
- Backend gets `DATABASE_URL` from environment → connects to database
- Backend uses `FRONTEND_ORIGIN` to allow CORS from Frontend

---

## Real-World Example

### Scenario: You've deployed and got these URLs from Zoho Catalyst

**Zoho Catalyst Assignment:**
```
Backend:  https://logbeacon-api-production-xyz789.catalyst.zoho.com
Frontend: https://logbeacon-web-production-xyz789.catalyst.zoho.com
Database: PostgreSQL with connection string
```

**Your Environment Variables (in Zoho Dashboard):**

Backend service (logbeacon-api):
```
DATABASE_URL = postgresql://admin:SecurePass123@pg-prod.catalyst.zoho.com:5432/logbeacon
FRONTEND_ORIGIN = https://logbeacon-web-production-xyz789.catalyst.zoho.com
NODE_ENV = production
```

Frontend service (logbeacon-web):
```
VITE_API_URL = https://logbeacon-api-production-xyz789.catalyst.zoho.com/api
```

### What Happens When User Visits

1. **User visits:** `https://logbeacon-web-production-xyz789.catalyst.zoho.com`
2. **Zoho serves:** React app (Frontend)
3. **Frontend loads and reads:** `VITE_API_URL` = `https://logbeacon-api-production-xyz789.catalyst.zoho.com/api`
4. **Frontend calls:** `https://logbeacon-api-production-xyz789.catalyst.zoho.com/api/logs`
5. **Backend checks:** `FRONTEND_ORIGIN` = `https://logbeacon-web-production-xyz789.catalyst.zoho.com` ✓ Allowed!
6. **Backend connects to database using:** `DATABASE_URL` = `postgresql://admin:...`
7. **Database returns data** → **Backend returns to Frontend** → **User sees data**

---

## Common Mistakes

### ❌ Mistake #1: Wrong VITE_API_URL
```
# WRONG - Missing /api or using wrong domain
VITE_API_URL = https://logbeacon-api-production-xyz789.catalyst.zoho.com
VITE_API_URL = https://logbeacon-api-production-xyz789.catalyst.zoho.com/

# CORRECT
VITE_API_URL = https://logbeacon-api-production-xyz789.catalyst.zoho.com/api
```
**Result:** Frontend can't reach API → "Network error" or "Failed to fetch"

### ❌ Mistake #2: DATABASE_URL Not Set
```
# If you forget to set DATABASE_URL
# Backend won't start → "connection failed" error
```
**Result:** Backend service crashes → Can't access API

### ❌ Mistake #3: FRONTEND_ORIGIN Wrong
```
# WRONG - Missing protocol or different URL
FRONTEND_ORIGIN = logbeacon-web-production-xyz789.catalyst.zoho.com
FRONTEND_ORIGIN = https://logbeacon-web.catalyst.zoho.com

# CORRECT - Must match exactly
FRONTEND_ORIGIN = https://logbeacon-web-production-xyz789.catalyst.zoho.com
```
**Result:** CORS error → Frontend can call API but browser blocks it

### ❌ Mistake #4: Database Connection String Format
```
# WRONG - Missing protocol or port
DATABASE_URL = admin:pass@host/logbeacon
DATABASE_URL = postgres://admin:pass@host:5432

# CORRECT - Full format
DATABASE_URL = postgresql://admin:pass@host:5432/logbeacon
# or for MySQL
DATABASE_URL = mysql://admin:pass@host:3306/logbeacon
```
**Result:** Backend can't connect to database → Service fails to start

### ❌ Mistake #5: Setting Variables in Wrong Service
```
# If you set VITE_API_URL in Backend service instead of Frontend
# Frontend won't have it → won't know where to call API

# Always use:
# - Backend service for: DATABASE_URL, FRONTEND_ORIGIN, NODE_ENV, OPENAI_API_KEY
# - Frontend service for: VITE_API_URL
```
**Result:** Frontend can't find the variable → Falls back to default/error

---

## Checklist Before Pushing

- [ ] Database created (PostgreSQL or MySQL)
- [ ] DATABASE_URL copied from database provider
- [ ] Code committed locally
- [ ] Ready to push to `main` branch

## Checklist After First Deployment

- [ ] Check deployment logs for errors
- [ ] Note the Backend URL (e.g., `https://logbeacon-api-production-abc123.catalyst.zoho.com`)
- [ ] Note the Frontend URL (e.g., `https://logbeacon-web-production-abc123.catalyst.zoho.com`)
- [ ] Both services show "Running" status

## Checklist After Setting Environment Variables

- [ ] DATABASE_URL added to Backend service ✓
- [ ] FRONTEND_ORIGIN added to Backend service ✓
- [ ] NODE_ENV added to Backend service ✓
- [ ] VITE_API_URL added to Frontend service ✓
- [ ] Redeploy triggered in Zoho Catalyst ✓
- [ ] Wait for deployment to complete ✓
- [ ] Test health check: `curl https://backend-url/api/health`
- [ ] Test frontend: Visit frontend URL in browser
- [ ] Check logs for any errors

---

## Support Resources

- **Zoho Catalyst Docs:** https://docs.zoho.com/catalyst/
- **Prisma Database Guide:** https://www.prisma.io/docs/getting-started/setup-prisma/start-from-scratch
- **PostgreSQL Connection:** https://www.postgresql.org/docs/current/libpq-connect.html
- **MySQL Connection:** https://dev.mysql.com/doc/refman/8.0/en/connecting.html

