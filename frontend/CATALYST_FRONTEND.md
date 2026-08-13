# Frontend Configuration for Zoho Catalyst Deployment
# This file documents the frontend service requirements and configurations

## Frontend Service (logbeacon-web)

### Technology Stack
- **Framework**: React 19
- **Build Tool**: Vite 6
- **Package Manager**: npm

### Build Process
1. Install dependencies: `npm install`
2. Build React app: `vite build`
3. Output: `dist/` directory (static files)

### Build Output
- All static files are served from the `dist/` directory
- Single Page Application (SPA) configuration with rewrite rules

### Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_API_URL` | ✓ | Backend API URL | `https://logbeacon-api.catalyst.zoho.com/api` |

**Note**: Only variables prefixed with `VITE_` are exposed to the client

### API Integration
- **Configuration**: Use `import.meta.env.VITE_API_URL` to access the API URL
- **Base URL**: Points to backend API endpoints (`/api/logs`, `/api/incidents`, etc.)
- **Requests**: Include credentials for CORS requests if needed

### SPA Routing
All routes except static assets are rewritten to `index.html` for React Router to handle client-side routing:
```
/* → /index.html (200)
```

### Static Assets
- **Location**: `public/` directory (if exists)
- **Build Output**: `dist/` directory
- **Caching**: Handled by Zoho Catalyst CDN

### Dependencies

#### Production
- `react` - UI framework
- `react-dom` - DOM rendering
- `react-router-dom` - Client-side routing
- `three` - 3D graphics library
- `@react-three/fiber` - React renderer for Three.js
- `@react-three/drei` - Useful helpers for Three.js
- `gsap` - Animation library
- `motion` - Animation library
- `ogl` - WebGL library

#### Development
- `vite` - Build tool
- `@vitejs/plugin-react` - React plugin for Vite
- TypeScript tools

### Build Configuration
- **Config File**: `vite.config.ts`
- **TypeScript**: Enabled with `tsconfig.json`
- **Optimization**: Automatic tree-shaking and code splitting

### Local Development
```bash
# Install dependencies
npm install

# Run development server with HMR (hot reload)
npm run dev
# Typically runs on http://localhost:5173

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Environment Setup for Development
Create a `.env.local` file (not committed to git):
```
VITE_API_URL=http://localhost:3000/api
```

### Production Deployment
1. **Build**: `npm run build` creates optimized `dist/` folder
2. **Static Serving**: Zoho Catalyst serves all files from `dist/`
3. **SPA Routing**: All routes redirect to `index.html`
4. **Environment Variable**: `VITE_API_URL` must point to production backend

### Performance Considerations
- Vite automatically optimizes chunks and assets
- Tree-shaking removes unused code
- CSS is extracted and optimized
- Images and assets are hashed for caching

### API Communication Example
```typescript
// Access API URL from environment
const apiUrl = import.meta.env.VITE_API_URL;

// Make requests to backend
fetch(`${apiUrl}/logs`)
  .then(res => res.json())
  .then(data => console.log(data));
```

### Troubleshooting

#### API Calls Return 404
- Check `VITE_API_URL` environment variable is set correctly
- Verify backend service is running
- Check CORS configuration on backend

#### Assets Not Loading
- Ensure static files are in `public/` directory
- Check build output in `dist/` directory
- Verify Vite configuration

#### SPA Routing Not Working
- Verify rewrite rule in `catalyst.yaml`
- Check browser console for errors
- Ensure React Router is properly configured

### Build Output Structure
```
dist/
├── index.html          # Main entry point
├── assets/
│   ├── [hash].js       # JavaScript chunks
│   ├── [hash].css      # Stylesheets
│   └── [hash].[ext]    # Images and assets
└── [other-assets]      # Public assets
```
