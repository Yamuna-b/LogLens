# LogBeacon - Zoho Catalyst Deployment Guide

## Overview
This project is configured for deployment on Zoho Catalyst with two services:
- **Backend API** (`logbeacon-api`) - Node.js/Express server with Prisma ORM
- **Frontend** (`logbeacon-web`) - React + Vite static site

## Prerequisites
- Zoho Catalyst account
- Git repository connected to Zoho Catalyst
- Database (PostgreSQL or MySQL) - can be provisioned through Zoho Catalyst or externally

## Deployment Steps

### 1. Create Zoho Catalyst Project
1. Go to [Zoho Catalyst Console](https://catalyst.zoho.com)
2. Click "Create Project" and select your Git repository
3. Configure the project settings

### 2. Set Environment Variables
1. Go to **Project Settings > Environment Variables**
2. Add the following required variables:

#### Backend Variables (logbeacon-api)
- `DATABASE_URL` - Your database connection string
- `FRONTEND_ORIGIN` - Frontend URL(s) for CORS (e.g., `https://logbeacon-web-xxx.catalyst.zoho.com`)
- `OPENAI_API_KEY` (optional) - For AI features
- `NODE_ENV` - Set to `production`

#### Frontend Variables (logbeacon-web)
- `VITE_API_URL` - Backend API URL (e.g., `https://logbeacon-api-xxx.catalyst.zoho.com/api`)

**Tip**: Use the `.catalyst.env.example` file as a template for environment variables.

### 3. Database Setup
1. **Option A: Zoho Catalyst Database**
   - Create a database in Zoho Catalyst Dashboard
   - Copy the `DATABASE_URL` to environment variables

2. **Option B: External Database**
   - Set up PostgreSQL or MySQL externally
   - Provide the connection string in `DATABASE_URL`

### 4. Deploy
1. **Automatic**: Push changes to the `main` branch - deployment happens automatically
2. **Manual**: Go to **Deploy** in Zoho Catalyst console and trigger deployment

### 5. Monitor Deployment
- View deployment logs in **Deployments** tab
- Check service health in **Services** tab
- Monitor logs in **Logs** section

## Architecture

```
LogBeacon Zoho Catalyst
├── logbeacon-api (Node.js Service)
│   ├── Express server on port 3000
│   ├── Prisma ORM for database
│   ├── CORS enabled for frontend
│   └── Routes: /api/health, /api/logs, /api/incidents
│
├── logbeacon-web (Static Site)
│   ├── React + Vite build output
│   ├── SPA routing via rewrite rules
│   └── Connected to API via VITE_API_URL
│
└── Database (PostgreSQL or MySQL)
    └── Connected via DATABASE_URL
```

## Build & Start Commands

### Backend
- **Build**: `npm install && npm run build`
  - Runs Prisma code generation
  - Compiles TypeScript to JavaScript
  
- **Start**: `npx prisma migrate deploy && npm start`
  - Applies database migrations
  - Starts the Express server

### Frontend
- **Build**: `npm install && npm run build`
  - Builds React app with Vite
  - Output goes to `dist/` directory
  
- **Serve**: Static site served automatically

## Configuration Files

- `catalyst.yaml` - Main deployment configuration for Zoho Catalyst
- `.catalystignore` - Files to exclude from deployment
- `.catalyst.env.example` - Environment variables template

## Scaling & Resources

### Backend Service (logbeacon-api)
- **Memory**: 512Mi (configurable)
- **CPU**: 0.5 cores (configurable)
- Scale up if handling high load

### Frontend Service (logbeacon-web)
- **CDN**: Automatically enabled
- **Caching**: Static files cached by Zoho Catalyst

## Health Checks

The backend API exposes a health check endpoint:
- **Endpoint**: `GET /api/health`
- **Response**: `{ "ok": true, "service": "logbeacon" }`
- **Interval**: 30 seconds
- **Timeout**: 5 seconds

## Rollback

To rollback to a previous deployment:
1. Go to **Deployments** tab
2. Find the previous working deployment
3. Click **Rollback**
4. Confirm the action

Previous 3 versions are kept by default (configurable in `catalyst.yaml`).

## Logging

View logs for your services:
1. Go to **Logs** in Zoho Catalyst Dashboard
2. Filter by service (logbeacon-api or logbeacon-web)
3. Adjust log level in `catalyst.yaml` if needed

## Troubleshooting

### Build Fails
- Check `catalyst.yaml` build commands
- Verify all dependencies are in `package.json`
- Check Node.js version (should be 20+)

### Application Won't Start
- Verify `DATABASE_URL` environment variable is set
- Check database connection
- Review logs in Zoho Catalyst Dashboard

### CORS Errors
- Verify `FRONTEND_ORIGIN` includes your frontend URL
- Format should be comma-separated URLs

### Database Issues
- Ensure migrations run successfully: `npx prisma migrate deploy`
- Check database connectivity from backend service
- Review Prisma logs

## Removed Deployment Configs

The following old deployment configurations have been removed:
- `backend/render.yaml` - Render deployment config
- `frontend/vercel.json` - Vercel deployment config
- `Dockerfile` (if exists) - Docker config

These have been replaced by the unified `catalyst.yaml` configuration.

## Support

For issues with:
- **Zoho Catalyst**: Visit [Zoho Catalyst Help](https://help.zoho.com/portal/en/kb/catalyst)
- **Database (Prisma)**: Check [Prisma Documentation](https://www.prisma.io/docs/)
- **Express.js**: See [Express.js Documentation](https://expressjs.com/)
- **React/Vite**: Visit [Vite Documentation](https://vitejs.dev/)

## Next Steps

1. ✅ Configure environment variables in Zoho Catalyst Dashboard
2. ✅ Set up database and provide `DATABASE_URL`
3. ✅ Push to main branch to trigger deployment
4. ✅ Monitor logs during deployment
5. ✅ Test API health endpoint: `/api/health`
6. ✅ Test frontend application
