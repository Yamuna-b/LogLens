# Zoho Catalyst Deployment Checklist

Use this checklist to ensure your LogBeacon project is ready for Zoho Catalyst deployment.

## Pre-Deployment Setup

- [ ] Node.js version 20 or higher installed
- [ ] Git repository configured and connected to Zoho Catalyst
- [ ] All local changes committed to the main branch
- [ ] `.git/` folder is in the root directory
- [ ] No uncommitted changes in working directory

## Backend Configuration

- [ ] Backend `package.json` has `build` script
- [ ] Backend `package.json` has `start` script
- [ ] `backend/prisma/schema.prisma` exists
- [ ] `backend/src/index.ts` configures port from environment or defaults to 3000
- [ ] Backend routes configured (`/api/health`, `/api/logs`, `/api/incidents`)
- [ ] CORS is configured to accept `FRONTEND_ORIGIN` environment variable
- [ ] `backend/render.yaml` has been removed
- [ ] `backend/.env` file is not committed (in `.gitignore`)

## Frontend Configuration

- [ ] Frontend `package.json` has `build` script
- [ ] Frontend `vite.config.ts` exists and is configured
- [ ] Frontend uses `import.meta.env.VITE_API_URL` for API calls
- [ ] Build output directory is `dist/`
- [ ] `frontend/vercel.json` has been removed
- [ ] `frontend/.env` file is not committed (in `.gitignore`)

## Zoho Catalyst Configuration

- [ ] `catalyst.yaml` exists in project root
- [ ] `.catalystignore` exists in project root
- [ ] `.catalyst.env.example` exists with all environment variable templates
- [ ] `CATALYST_DEPLOYMENT.md` exists in project root
- [ ] Validation scripts exist:
  - [ ] `validate-catalyst-deployment.sh` (bash)
  - [ ] `validate-catalyst-deployment.ps1` (PowerShell)

## Database Setup

- [ ] Database connection string (`DATABASE_URL`) obtained
- [ ] Database supports PostgreSQL or MySQL
- [ ] Database is accessible from Zoho Catalyst servers
- [ ] Database user has appropriate permissions for migrations
- [ ] Database name and schema match Prisma schema

## Environment Variables in Zoho Catalyst Dashboard

### Backend (logbeacon-api)
- [ ] `DATABASE_URL` - Set to your database connection string
- [ ] `FRONTEND_ORIGIN` - Set to frontend URL (e.g., `https://logbeacon-web-xxx.catalyst.zoho.com`)
- [ ] `NODE_ENV` - Set to `production`
- [ ] `OPENAI_API_KEY` - Set if using AI summarization (optional)
- [ ] `PORT` - Optional (defaults to 3000)

### Frontend (logbeacon-web)
- [ ] `VITE_API_URL` - Set to backend API URL (e.g., `https://logbeacon-api-xxx.catalyst.zoho.com/api`)

## Project Files Cleanup

- [ ] Removed `backend/render.yaml`
- [ ] Removed `frontend/vercel.json`
- [ ] Removed `Dockerfile` (if any)
- [ ] Removed `docker-compose.yml` (if any)
- [ ] Removed old deployment documentation

## Documentation

- [ ] `CATALYST_DEPLOYMENT.md` reviewed
- [ ] `backend/CATALYST_BACKEND.md` reviewed
- [ ] `frontend/CATALYST_FRONTEND.md` reviewed
- [ ] `.catalyst.env.example` reviewed and understood
- [ ] `README.md` updated with Zoho Catalyst information (if needed)

## Testing & Validation

### Local Testing
- [ ] Backend: `npm run build` completes successfully
- [ ] Backend: `npm start` runs without errors
- [ ] Frontend: `npm run build` completes successfully
- [ ] Health check: `GET http://localhost:3000/api/health` returns `{ "ok": true, "service": "logbeacon" }`

### Run Validation Script
- [ ] Windows: Run `.\validate-catalyst-deployment.ps1` with no errors
- [ ] Linux/Mac: Run `bash validate-catalyst-deployment.sh` with no errors

## Git & Deployment

- [ ] All changes committed to main branch
- [ ] Commit message: "Deploy LogBeacon to Zoho Catalyst"
- [ ] Ready to push to main branch (auto-deployment will trigger)

## Post-Deployment Verification

- [ ] Services appear in Zoho Catalyst Dashboard
- [ ] Build logs show successful build
- [ ] Backend service shows "Running" status
- [ ] Frontend service shows "Running" status
- [ ] Backend health check passes: `GET /api/health`
- [ ] Frontend loads without 404 errors
- [ ] Frontend can communicate with backend API
- [ ] Database migrations completed successfully
- [ ] Application logs show no errors

## Monitoring

- [ ] Zoho Catalyst Logs section configured
- [ ] Health checks running and passing
- [ ] Alert notifications configured (optional)
- [ ] Deployment status page bookmarked

## Rollback Procedure (If Needed)

- [ ] Previous deployments are available in history
- [ ] Know how to rollback to previous version
- [ ] Backup of database taken (if applicable)

## Support & Troubleshooting

- [ ] Reviewed CATALYST_DEPLOYMENT.md troubleshooting section
- [ ] Have Zoho Catalyst support contact info
- [ ] Familiar with viewing deployment logs
- [ ] Know how to check service health

---

## Quick Command Reference

### Validation
```bash
# Linux/Mac
bash validate-catalyst-deployment.sh

# Windows PowerShell
.\validate-catalyst-deployment.ps1
```

### Deploy to Zoho Catalyst
```bash
git add .
git commit -m "Deploy LogBeacon to Zoho Catalyst"
git push origin main
# Zoho Catalyst will auto-deploy
```

### Monitor Deployment
```bash
# View in Zoho Catalyst Dashboard:
# 1. Go to Deployments tab
# 2. Watch build and deployment progress
# 3. Check service status when complete
```

---

**Last Updated**: 2026-08-13
**Project**: LogBeacon
**Deployment Platform**: Zoho Catalyst
**Status**: Ready for Deployment
