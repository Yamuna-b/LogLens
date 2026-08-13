# Quick Reference: Environment Variables

## The 4 Essential Variables

### 1. DATABASE_URL (Backend only)
**What it is:** Connection string to your database  
**Where to get it:**
- If using Zoho Catalyst Database: Zoho Dashboard → Services → Database → Copy connection string
- If using external (AWS RDS, Azure, etc.): Get from your database provider's console
- Should look like: `postgresql://username:password@host:port/dbname`

**To find it:**
1. Log into your database provider (Zoho / AWS / Azure / etc.)
2. Look for "Connection String" or "Endpoint"
3. Format it as: `protocol://user:password@host:port/database`

---

### 2. FRONTEND_ORIGIN (Backend only)
**What it is:** Your Frontend URL (tells Backend to allow API calls from this URL)  
**When you get it:**
- After first deployment, Zoho Catalyst assigns a URL
- Format: `https://logbeacon-web-production-abc123.catalyst.zoho.com`

**How to find it:**
1. Wait for first deployment to complete
2. Go to Zoho Catalyst Dashboard → Deployments
3. Find "logbeacon-web" service
4. Copy the Frontend URL
5. Paste into FRONTEND_ORIGIN variable

---

### 3. VITE_API_URL (Frontend only)
**What it is:** Your Backend API URL (tells Frontend where to call API)  
**When you get it:**
- After first deployment, Zoho Catalyst assigns a URL
- Format: `https://logbeacon-api-production-abc123.catalyst.zoho.com/api`
- Note the `/api` at the end!

**How to find it:**
1. Wait for first deployment to complete
2. Go to Zoho Catalyst Dashboard → Deployments
3. Find "logbeacon-api" service
4. Copy the Backend URL
5. Add `/api` at the end
6. Paste into VITE_API_URL variable

---

### 4. OPENAI_API_KEY (Backend only, OPTIONAL)
**What it is:** For AI features in LogBeacon  
**Where to get it:**
1. Go to https://platform.openai.com/account/api-keys
2. Click "+ Create new secret key"
3. Copy the key (you can only see it once!)
4. Paste into OPENAI_API_KEY variable

---

## Step-by-Step: 5 Minutes

### Before Deployment
```bash
# 1. Set up database (AWS RDS, Azure, Zoho, etc.)
#    → Copy the connection string

# 2. Commit and push code
git add .
git commit -m "Deploy LogBeacon"
git push origin main

# 3. Wait ~2-5 minutes for first deployment to complete
```

### After First Deployment
```
1. Go to Zoho Catalyst Dashboard
2. Wait for both services to show "Running"
3. Note the URLs:
   - Backend URL: https://logbeacon-api-production-xyz.catalyst.zoho.com
   - Frontend URL: https://logbeacon-web-production-xyz.catalyst.zoho.com
```

### Set Environment Variables
```
1. Go to Zoho Catalyst Dashboard → Settings → Environment Variables

2. Add these to BACKEND service (logbeacon-api):
   DATABASE_URL = postgresql://user:pass@host:5432/logbeacon
   FRONTEND_ORIGIN = https://logbeacon-web-production-xyz.catalyst.zoho.com
   NODE_ENV = production
   
3. Add this to FRONTEND service (logbeacon-web):
   VITE_API_URL = https://logbeacon-api-production-xyz.catalyst.zoho.com/api

4. Click Redeploy and wait for completion
```

### Test It Works
```bash
# Test backend health
curl https://logbeacon-api-production-xyz.catalyst.zoho.com/api/health

# Visit frontend in browser
https://logbeacon-web-production-xyz.catalyst.zoho.com
```

---

## Example Values (Real Scenario)

```
After deployment, you get:
Backend URL:  https://logbeacon-api-production-abc123.catalyst.zoho.com
Frontend URL: https://logbeacon-web-production-abc123.catalyst.zoho.com

Database connection string: postgresql://admin:MyPass123@pg.catalyst.zoho.com:5432/logbeacon

YOUR VARIABLES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Backend (logbeacon-api):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DATABASE_URL = postgresql://admin:MyPass123@pg.catalyst.zoho.com:5432/logbeacon
FRONTEND_ORIGIN = https://logbeacon-web-production-abc123.catalyst.zoho.com
NODE_ENV = production

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Frontend (logbeacon-web):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VITE_API_URL = https://logbeacon-api-production-abc123.catalyst.zoho.com/api
```

---

## Troubleshooting Quick Fixes

| Problem | Likely Cause | Fix |
|---------|--------------|-----|
| "Network Error" from frontend | VITE_API_URL wrong | Check it includes `/api` and matches backend URL |
| "Connection refused" in backend logs | DATABASE_URL wrong | Verify connection string and database is running |
| "CORS error" in browser console | FRONTEND_ORIGIN wrong | Ensure it matches your frontend URL exactly (with https://) |
| Backend service won't start | Missing DATABASE_URL | Add DATABASE_URL to backend environment variables |
| Frontend can't reach API | VITE_API_URL missing | Add VITE_API_URL to frontend environment variables |

---

## File References

- Full guide: `ENVIRONMENT_VARIABLES_SETUP.md`
- Architecture diagram: `DEPLOYMENT_ARCHITECTURE.md`
- Environment template: `.catalyst.env.example`
- Deployment guide: `CATALYST_DEPLOYMENT.md`

