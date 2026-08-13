# 🚀 Quick Start - Zoho Catalyst Deployment

Get LogBeacon deployed to Zoho Catalyst in **5 minutes**!

## Step 1: Validate Setup (1 min)

Run the validation script:

**Windows:**
```powershell
.\validate-catalyst-deployment.ps1
```

**Linux/Mac:**
```bash
bash validate-catalyst-deployment.sh
```

Expected output: ✅ All validation checks passed!

## Step 2: Prepare Environment Variables (2 min)

Get these from your Zoho Catalyst dashboard or external services:

```env
# Required: Backend
DATABASE_URL=postgresql://user:password@host:5432/logbeacon
FRONTEND_ORIGIN=https://logbeacon-web-xxx.catalyst.zoho.com

# Required: Frontend
VITE_API_URL=https://logbeacon-api-xxx.catalyst.zoho.com/api

# Optional: AI Features
OPENAI_API_KEY=sk-xxxxxxxxxxxx
```

See `.catalyst.env.example` for full template.

## Step 3: Commit & Deploy (2 min)

```bash
# Stage all changes
git add .

# Commit
git commit -m "Deploy LogBeacon to Zoho Catalyst"

# Push to main (auto-deployment triggers)
git push origin main
```

That's it! 🎉

## Monitor Deployment

1. Go to **Zoho Catalyst Dashboard**
2. Click **Deployments**
3. Watch the build progress
4. Check service status when complete

## Test Deployment

Once deployment completes:

1. **Test Backend Health:**
   ```
   GET https://logbeacon-api-xxx.catalyst.zoho.com/api/health
   ```
   Expected: `{ "ok": true, "service": "logbeacon" }`

2. **Test Frontend:**
   - Open `https://logbeacon-web-xxx.catalyst.zoho.com`
   - Should load without errors

3. **Test Frontend → Backend Connection:**
   - Open browser DevTools (F12)
   - Create a log or incident
   - Check Network tab - API calls should succeed

## What Was Configured?

✅ **Backend** (Node.js)
- Express API server
- Prisma database ORM
- Automatic database migrations
- Health checks

✅ **Frontend** (React + Vite)
- Static site deployment
- SPA routing
- API integration
- Optimized build output

✅ **Configuration**
- Unified `catalyst.yaml`
- Environment variable management
- Auto-deployment on main branch
- Health monitoring

✅ **Documentation**
- Detailed deployment guide
- Backend/Frontend specific docs
- Troubleshooting guide
- Deployment checklist

## Need Help?

| Issue | Solution |
|-------|----------|
| Build fails | Check `catalyst.yaml` build commands, review Node.js version |
| API unreachable | Verify `DATABASE_URL` and `FRONTEND_ORIGIN` environment variables |
| CORS errors | Ensure `FRONTEND_ORIGIN` includes your frontend URL |
| Database errors | Run migrations: check Prisma configuration |
| Deployment stuck | Check Zoho Catalyst Dashboard logs |

📖 **Full guides available:**
- [CATALYST_DEPLOYMENT.md](CATALYST_DEPLOYMENT.md) - Comprehensive guide
- [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) - Verification checklist
- [backend/CATALYST_BACKEND.md](backend/CATALYST_BACKEND.md) - Backend details
- [frontend/CATALYST_FRONTEND.md](frontend/CATALYST_FRONTEND.md) - Frontend details

## Key Features

🔄 **Auto-Deploy** - Push to main = automatic deployment
📊 **Health Checks** - Built-in monitoring every 30 seconds
🔙 **Rollback** - Easy rollback to previous versions
📝 **Logs** - Detailed logging for debugging
📈 **Scalable** - Adjust CPU/memory as needed
🔐 **Secure** - Environment variables stored securely

---

**You're all set!** 🎊

Your LogBeacon frontend and backend are ready to deploy together on Zoho Catalyst.

Push to main branch and watch the magic happen! ✨
