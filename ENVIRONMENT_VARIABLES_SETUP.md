# Environment Variables Setup Guide for Zoho Catalyst Deployment

## Quick Summary

| Variable | Purpose | Where to Get | Backend/Frontend |
|----------|---------|--------------|------------------|
| `DATABASE_URL` | Database connection string | Create database, copy connection string | Backend only |
| `FRONTEND_ORIGIN` | Frontend URL for CORS (allows API calls from frontend) | Zoho Catalyst assigns after deployment | Backend only |
| `VITE_API_URL` | Backend API URL that frontend uses to call API | Zoho Catalyst assigns after deployment | Frontend only |
| `OPENAI_API_KEY` | (Optional) For AI features | Get from OpenAI account | Backend only |

---

## Step-by-Step Setup

### Step 1: Create/Setup Database

**Option A: PostgreSQL on Zoho Catalyst (Recommended for beginners)**

1. Go to [Zoho Catalyst Console](https://catalyst.zoho.com)
2. Select your project
3. In left sidebar, look for **Services** or **Database** section
4. Click **Add Database** (or **Database** → **Add New**)
5. Choose:
   - **Type**: PostgreSQL (or MySQL)
   - **Plan**: Free tier (if available) or your preferred tier
   - **Region**: Select region closest to your users
6. Click **Create Database**
7. **Wait 2-5 minutes** for provisioning
8. Once ready, Zoho displays connection details:
   ```
   Host:     pg-prod.catalyst.zoho.com
   Port:     5432
   Username: admin
   Password: [auto-generated, copy this]
   Database: logbeacon
   ```
9. **Build CONNECTION STRING:**
   ```
   postgresql://admin:[PASSWORD]@pg-prod.catalyst.zoho.com:5432/logbeacon
   ```
10. **Copy this entire connection string** - you'll need it in Step 3

**Option B: PostgreSQL on External Server (AWS RDS, Azure Database, etc.)**

1. Create a PostgreSQL database on AWS RDS, Azure, DigitalOcean, etc.
2. In the database management console, find the connection string/endpoint
3. Format it as: `postgresql://username:password@hostname:5432/databasename`

**Option C: MySQL on Zoho Catalyst**

1. Go to [Zoho Catalyst Console](https://catalyst.zoho.com)
2. Select your project
3. Click **Services** → **Database**
4. Click **Add Database** → Select **MySQL**
5. Choose plan and region
6. Create the database
7. Copy the connection string (looks like: `mysql://user:password@host:port/dbname`)

**Example DATABASE_URL values:**
```
# PostgreSQL on Zoho Catalyst
postgresql://admin:mySecurePass123@pg-prod.catalyst.zoho.com:5432/logbeacon_prod

# PostgreSQL on AWS RDS
postgresql://admin:myPassword@logbeacon.c12345.us-east-1.rds.amazonaws.com:5432/logbeacon

# MySQL anywhere
mysql://root:myPass@database.example.com:3306/logbeacon_db
```

---

### Step 2: Deploy to Get Zoho URLs (First Time)

**⚠️ IMPORTANT: Zoho Catalyst Has TWO Different Services**

What you saw in "Create Deployment" is **Slate** (frontend only). LogBeacon needs BOTH:
- **Slate** → Frontend (React + Vite)
- **Services** → Backend (Node.js + Express + Database)

**Setup Process:**

1. Go to [Zoho Catalyst Console](https://catalyst.zoho.com)
2. Select your project

**2A: Create Frontend Deployment (Slate)**
- Click **Slate** in left sidebar
- Click **Create Deployment**
- Fill form:
  ```
  App Name:         LogBeacon-Web
  Deployment Name:  logbeacon-web-production
  Repository:       Yamuna-b/LogBeacon
  Branch:           main
  Framework:        React + Vite     ← SELECT THIS
  Root Path:        frontend         ← ENTER THIS
  ✓ Enable Auto Deploy
  ```
- Click **Create Deployment**
- **Wait 3-5 minutes** for build
- **Copy this URL:** `https://logbeacon-web-production-abc123.catalyst.zoho.com`

**2B: Create Backend Deployment (Services)**
- Click **Services** (or **Functions**) in left sidebar
- Click **Add Service** or **Create Service** 
- Fill form:
  ```
  Service Name:     logbeacon-api
  Runtime:          Node.js 20 (or latest)
  Repository:       Yamuna-b/LogBeacon
  Branch:           main
  Source Path:      backend          ← ENTER THIS
  Build Command:    npm install && npm run build
  Start Command:    npx prisma migrate deploy && npm start
  ✓ Enable Auto Deploy
  ```
- Click **Create Service**
- **Wait 3-5 minutes** for build
- **Copy this URL:** `https://logbeacon-api-production-xyz789.catalyst.zoho.com`

**Result: You now have THREE URLs:**
1. Frontend:  `https://logbeacon-web-production-abc123.catalyst.zoho.com`
2. Backend:   `https://logbeacon-api-production-xyz789.catalyst.zoho.com`
3. Database:  Connection string from Step 1

---

### Step 3: Set Environment Variables in Zoho Catalyst Dashboard

1. Go to [Zoho Catalyst Console](https://catalyst.zoho.com)
2. Select your project

**3A: Set Variables for BACKEND Service (logbeacon-api)**
```
In left sidebar: Click Services → logbeacon-api
    ↓
Click "Configuration" tab
    ↓
Expand "Environment Variables"
    ↓
Click "+ Add Variable"
```

Add these variables one by one:

**Variable 1: DATABASE_URL**
```
Name:   DATABASE_URL
Value:  postgresql://admin:YourPassword@pg-prod.catalyst.zoho.com:5432/logbeacon
        (or your external database connection string from Step 1)
[Save]
```

**Variable 2: FRONTEND_ORIGIN**
```
Name:   FRONTEND_ORIGIN
Value:  https://logbeacon-web-production-abc123.catalyst.zoho.com
        (the Frontend URL from Step 2A)
[Save]
```

**Variable 3: NODE_ENV**
```
Name:   NODE_ENV
Value:  production
[Save]
```

**Variable 4 (Optional): OPENAI_API_KEY**
```
Name:   OPENAI_API_KEY
Value:  sk-proj-xxxxxxxxxxxxx
        (only if you have AI features enabled)
[Save]
```

After adding all variables → Click **[Redeploy]** button

---

**3B: Set Variables for FRONTEND Service (Slate / logbeacon-web)**
```
In left sidebar: Click Slate → logbeacon-web (your deployment)
    ↓
Click "Configuration" tab
    ↓
Expand "Environment Variables"
    ↓
Click "+ Add Variable"
```

Add this variable:

**Variable: VITE_API_URL**
```
Name:   VITE_API_URL
Value:  https://logbeacon-api-production-xyz789.catalyst.zoho.com/api
        (the Backend URL from Step 2B with /api at the end)
[Save]
```

After adding → Click **[Redeploy]** button

#### For Frontend Service (logbeacon-web):

| Name | Value | Example |
|------|-------|---------|
| `VITE_API_URL` | Your backend URL + `/api` from Step 2 | `https://logbeacon-api-production-xxxxx.catalyst.zoho.com/api` |

**How to add in Zoho Dashboard:**

1. Click **+ Add Variable**
2. Enter the **Name** (e.g., `DATABASE_URL`)
3. Enter the **Value** (e.g., your database connection string)
4. Choose which service(s) should have this variable:
   - `DATABASE_URL`, `FRONTEND_ORIGIN`, `OPENAI_API_KEY` → Select **logbeacon-api**
   - `VITE_API_URL` → Select **logbeacon-web**
5. Click **Save**
6. Repeat for all variables

---

## Where to Get Optional Variables

### OPENAI_API_KEY (Optional - only needed if using AI features)

1. Go to [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Sign in or create an account
3. Click **+ Create new secret key**
4. Copy the key (you'll only see it once!)
5. Add as environment variable in Zoho Catalyst

**Format**: `sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## Complete Example Configuration

Let's say after deployment, Zoho Catalyst assigns you these URLs:
- Backend: `https://logbeacon-api-production-abc123.catalyst.zoho.com`
- Frontend: `https://logbeacon-web-production-abc123.catalyst.zoho.com`

And you created PostgreSQL database with connection: `postgresql://admin:MySecure123@pg-prod.catalyst.zoho.com:5432/logbeacon`

**Your Environment Variables should be:**

**Backend (logbeacon-api):**
```
DATABASE_URL=postgresql://admin:MySecure123@pg-prod.catalyst.zoho.com:5432/logbeacon
FRONTEND_ORIGIN=https://logbeacon-web-production-abc123.catalyst.zoho.com
NODE_ENV=production
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxx  (optional)
``
**Frontend (logbeacon-web):**
```
VITE_API_URL=https://logbeacon-api-production-abc123.catalyst.zoho.com/api
```

---

## Testing the Setup

After setting environment variables and redeploying:

### Test Backend Health Check
```bash
curl https://logbeacon-api-production-abc123.catalyst.zoho.com/api/health
```
Expected response:
```json
{
  "ok": true,
  "service": "logbeacon"
}
```

### Test Frontend
Visit: `https://logbeacon-web-production-abc123.catalyst.zoho.com`
- Should load the React app
- Should be able to interact with API endpoints

### Check Database Connection
The backend will run migrations automatically:
```bash
# Migrations run during backend startup
npx prisma migrate deploy
```
If this fails, check DATABASE_URL in logs.

---

## Troubleshooting

### "Connection refused" error
- Database might be down
- Check DATABASE_URL format is correct
- Verify database allows connections from Zoho Catalyst IP
- If using external database, ensure firewall allows traffic

### "CORS error" from frontend
- Ensure FRONTEND_ORIGIN matches your actual frontend URL
- It should include `https://` and match exactly (including protocol)
- Multiple URLs? Use comma-separated: `https://frontend1.com,https://frontend2.com`

### Frontend can't reach API
- Verify VITE_API_URL is correct and includes `/api` at the end
- Check if backend service is running (see Deployments tab)
- Test health check endpoint directly

### "Variable not found" errors in logs
- Double-check variable names in Zoho Catalyst match exactly
- Make sure variables are assigned to correct service
- Redeploy after adding variables (sometimes needed)

---

## Important Notes

🔒 **Security:**
- Never commit actual secrets/passwords to git
- Use `.catalyst.env.example` as template only
- Store real secrets only in Zoho Catalyst dashboard
- Rotate OPENAI_API_KEY regularly if using

⚙️ **After Setting Variables:**
1. Add variables in Zoho Catalyst dashboard
2. Go to **Deployments** tab
3. Click **Redeploy** to apply new environment variables
4. Wait for deployment to complete
5. Test endpoints to verify

📝 **Reference Files:**
- `.catalyst.env.example` - Template of all variables
- `catalyst.yaml` - Deployment configuration (which services need which vars)
- `backend/CATALYST_BACKEND.md` - Backend-specific documentation
- `frontend/CATALYST_FRONTEND.md` - Frontend-specific documentation

