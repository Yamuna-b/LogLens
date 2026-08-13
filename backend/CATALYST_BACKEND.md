# Backend API Configuration for Zoho Catalyst Deployment
# This file documents the backend service requirements and configurations

## Backend Service (logbeacon-api)

### Runtime
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **ORM**: Prisma

### Port
- **Default**: 3000
- **Environment Variable**: `PORT` (optional, defaults to 3000)

### Build Process
1. Install dependencies: `npm install`
2. Generate Prisma Client: `prisma generate`
3. Compile TypeScript: `tsc`
4. Output: `dist/` directory

### Startup Process
1. Apply database migrations: `npx prisma migrate deploy`
2. Start server: `node dist/index.js`

### Environment Variables Required

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | ✓ | Database connection string | `postgresql://user:pass@host:5432/logbeacon` |
| `FRONTEND_ORIGIN` | ✓ | Frontend URL(s) for CORS | `https://logbeacon-web.catalyst.zoho.com` |
| `OPENAI_API_KEY` | ✗ | OpenAI API key for AI features | `sk-...` |
| `NODE_ENV` | ✗ | Environment (production/development) | `production` |

### API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/health` | GET | Health check endpoint |
| `/api/logs` | GET, POST, etc. | Log management endpoints |
| `/api/incidents` | GET, POST, etc. | Incident management endpoints |

### Health Check
- **Endpoint**: `GET /api/health`
- **Expected Response**: `{ "ok": true, "service": "logbeacon" }`
- **Used for**: Load balancer and monitoring

### CORS Configuration
- **Allowed Origins**: Configured via `FRONTEND_ORIGIN` env variable
- **Credentials**: Enabled
- **Methods**: Standard HTTP methods

### Database
- **Supported**: PostgreSQL, MySQL, SQLite
- **Migrations**: Managed by Prisma Migrate
- **Schema**: Defined in `prisma/schema.prisma`

### Deployment Notes
- Prisma migrations run automatically on startup
- All dependencies must be in `package.json`
- Build artifacts are in `dist/` directory
- Ensure `DATABASE_URL` is set before starting

### Local Development
```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with local settings

# Run development server with hot reload
npm run dev

# Run database migrations
npm run db:migrate

# View database with Prisma Studio
npm run db:studio
```

### Production Considerations
- Always use Prisma migrate for schema changes
- Set appropriate resource limits (memory, CPU)
- Monitor database connections and query performance
- Enable CORS for specific trusted origins
- Use strong, unique API keys
- Implement rate limiting if needed
- Monitor application logs regularly
