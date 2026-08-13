# Zoho Catalyst: Step-by-Step Screenshots Guide

## Getting Your Assigned URLs After Deployment

### Step 1: Go to Zoho Catalyst Console
```
URL: https://catalyst.zoho.com
1. Sign in with your Zoho account
2. Select your LogBeacon project from the list
```

### Step 2: Find Your Service URLs
```
Left Sidebar → Click "Deployments"
    ↓
You'll see a deployment record (e.g., "Deployment #1 - Success")
    ↓
Click on it to expand
    ↓
You'll see:
    • logbeacon-api (Backend)
      └─ URL: https://logbeacon-api-production-abc123.catalyst.zoho.com
    
    • logbeacon-web (Frontend)
      └─ URL: https://logbeacon-web-production-abc123.catalyst.zoho.com

COPY THESE - YOU NEED THEM!
```

---

## Setting Environment Variables in Zoho Catalyst

### Go to Environment Variables Section
```
Left Sidebar Menu:
├── Project
├── Services
├── Deployments
├── Logs
└─→ Settings ← Click Here
    └─→ Environment Variables ← Click Here
```

OR Direct Path:
```
Zoho Catalyst Dashboard → Your Project → Settings → Environment Variables
```

### Adding Variables - Step by Step

#### Add Variable #1: DATABASE_URL

```
Click: "+ Add Variable" button
    ↓
Configuration Form:

┌─────────────────────────────────────────────────┐
│  Name:              DATABASE_URL                │
│                                                 │
│  Value:             postgresql://admin:Pass123  │
│                     @pg.catalyst.zoho.com:5432/ │
│                     logbeacon                   │
│                                                 │
│  Service:           ☑ logbeacon-api             │
│                     ☐ logbeacon-web             │
│                                                 │
│  Environment:       Production (or your env)    │
│                                                 │
│  [Add Variable Button]                          │
└─────────────────────────────────────────────────┘

⚠️  IMPORTANT: Check ONLY logbeacon-api for DATABASE_URL
    Frontend doesn't need database access!
```

#### Add Variable #2: FRONTEND_ORIGIN

```
Click: "+ Add Variable" button
    ↓
Configuration Form:

┌─────────────────────────────────────────────────┐
│  Name:              FRONTEND_ORIGIN             │
│                                                 │
│  Value:             https://logbeacon-web-     │
│                     production-abc123.catalyst. │
│                     zoho.com                    │
│                                                 │
│  Service:           ☑ logbeacon-api             │
│                     ☐ logbeacon-web             │
│                                                 │
│  Environment:       Production                  │
│                                                 │
│  [Add Variable Button]                          │
└─────────────────────────────────────────────────┘

⚠️  IMPORTANT: Must start with https:// and match exactly
```

#### Add Variable #3: NODE_ENV

```
Click: "+ Add Variable" button
    ↓
Configuration Form:

┌─────────────────────────────────────────────────┐
│  Name:              NODE_ENV                    │
│                                                 │
│  Value:             production                  │
│                                                 │
│  Service:           ☑ logbeacon-api             │
│                     ☐ logbeacon-web             │
│                                                 │
│  Environment:       Production                  │
│                                                 │
│  [Add Variable Button]                          │
└─────────────────────────────────────────────────┘
```

#### Add Variable #4: VITE_API_URL (Frontend)

```
Click: "+ Add Variable" button
    ↓
Configuration Form:

┌─────────────────────────────────────────────────┐
│  Name:              VITE_API_URL                │
│                                                 │
│  Value:             https://logbeacon-api-     │
│                     production-abc123.catalyst. │
│                     zoho.com/api                │
│                                                 │
│  Service:           ☐ logbeacon-api             │
│                     ☑ logbeacon-web             │
│                                                 │
│  Environment:       Production                  │
│                                                 │
│  [Add Variable Button]                          │
└─────────────────────────────────────────────────┘

⚠️  IMPORTANT: Check ONLY logbeacon-web
                MUST END WITH /api
```

#### Add Variable #5: OPENAI_API_KEY (Optional)

```
Click: "+ Add Variable" button
    ↓
Configuration Form:

┌─────────────────────────────────────────────────┐
│  Name:              OPENAI_API_KEY              │
│                                                 │
│  Value:             sk-proj-xxxxxxxxxxxxxxxx   │
│                                                 │
│  Service:           ☑ logbeacon-api             │
│                     ☐ logbeacon-web             │
│                                                 │
│  Environment:       Production                  │
│                                                 │
│  [Add Variable Button]                          │
└─────────────────────────────────────────────────┘

⚠️  Only if you're using OpenAI features!
    Leave empty if not needed.
```

---

## After Adding All Variables

```
Zoho Catalyst Dashboard:

1. Go to "Deployments" tab
   
2. Click "Redeploy" button
   (This applies the new environment variables)

3. Wait for the new deployment to complete
   - You'll see status changing:
     "Building..." → "Deploying..." → "Success"
   - This typically takes 2-5 minutes

4. When complete, both services should show "Running" status
```

---

## Verify Everything Works

### Test Backend API
```
Open your browser and go to:
https://logbeacon-api-production-abc123.catalyst.zoho.com/api/health

You should see:
{
  "ok": true,
  "service": "logbeacon"
}

If you see this → ✅ Backend is working!
```

### Test Frontend
```
Open your browser and go to:
https://logbeacon-web-production-abc123.catalyst.zoho.com

You should see:
- The LogBeacon React app loading
- No error messages in browser console

If you see this → ✅ Frontend is working!
```

### Test Frontend-to-Backend Connection
```
In your browser:
1. Go to https://logbeacon-web-production-abc123.catalyst.zoho.com
2. Open DevTools (F12 or Right-click → Inspect)
3. Go to Network tab
4. Interact with the app (click buttons, etc.)
5. Watch for API calls to logbeacon-api-production-xxx.catalyst.zoho.com

If you see API calls → ✅ Frontend is talking to Backend!
```

---

## Troubleshooting with Screenshots

### If Backend Service is Red/Failed
```
In Deployments tab, click the failed deployment
    ↓
Click "Logs" tab
    ↓
Look for error messages like:
- "DATABASE_URL not found" → Need to add DATABASE_URL variable
- "connect ECONNREFUSED" → Database not accessible
- "listen EADDRINUSE" → Port conflict (rare)

Copy the error, search in CATALYST_DEPLOYMENT.md Troubleshooting section
```

### If Frontend Service is Red/Failed
```
In Deployments tab, click the failed deployment
    ↓
Click "Logs" tab
    ↓
Look for error messages like:
- "Build failed" → Check frontend/package.json has build script
- "yarn/npm not found" → Node.js issue (rare)

Copy the error, search in CATALYST_DEPLOYMENT.md Troubleshooting section
```

### If Frontend Loads but Can't Reach API
```
In Browser DevTools (F12):
1. Go to Console tab
2. Look for errors like: "GET https://logbeacon-api-xxx/api/logs 500"

Likely issues:
- ❌ VITE_API_URL is wrong in environment variables
- ❌ VITE_API_URL missing /api at end
- ❌ Backend service is down
- ❌ FRONTEND_ORIGIN not set, so backend is blocking CORS

Fix: Check environment variables again, redeploy, wait 2-5 min
```

---

## Variable Checklist for Each Service

### Backend Service (logbeacon-api) Must Have:
- ☑ DATABASE_URL
- ☑ FRONTEND_ORIGIN  
- ☑ NODE_ENV = "production"
- ☐ OPENAI_API_KEY (optional)

### Frontend Service (logbeacon-web) Must Have:
- ☑ VITE_API_URL

---

## Quick Copy-Paste Template

When setting up, fill in this template:

```
After seeing these URLs in Zoho Dashboard:
Backend:  https://logbeacon-api-production-ABC123.catalyst.zoho.com
Frontend: https://logbeacon-web-production-XYZ789.catalyst.zoho.com
Database: postgresql://user:pass@host:5432/logbeacon

Your Environment Variables:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Service: logbeacon-api (Backend)
1. DATABASE_URL = postgresql://user:pass@host:5432/logbeacon
2. FRONTEND_ORIGIN = https://logbeacon-web-production-XYZ789.catalyst.zoho.com
3. NODE_ENV = production

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Service: logbeacon-web (Frontend)
1. VITE_API_URL = https://logbeacon-api-production-ABC123.catalyst.zoho.com/api

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

