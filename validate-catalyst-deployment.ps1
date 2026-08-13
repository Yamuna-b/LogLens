# Zoho Catalyst - Pre-deployment Validation Script (PowerShell)
# Run this script before pushing to main branch to validate deployment readiness

Write-Host "🔍 LogBeacon - Zoho Catalyst Deployment Validation" -ForegroundColor Cyan
Write-Host "=================================================="
Write-Host ""

$errorOccurred = $false
$backendHasBuild = $false
$backendHasStart = $false
$frontendHasBuild = $false

# Check Node.js version
Write-Host "✓ Checking Node.js version..." -ForegroundColor Green
$nodeVersion = node -v
$nodeMajorVersion = $nodeVersion -replace 'v(\d+)\..*', '$1'
if ($nodeMajorVersion -lt 20) {
    Write-Host "❌ Node.js 20+ required. Current: $nodeVersion" -ForegroundColor Red
    $errorOccurred = $true
} else {
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
}
Write-Host ""

# Check backend configuration
Write-Host "✓ Validating backend configuration..." -ForegroundColor Green
if (Test-Path "backend/package.json") {
    $packageContent = Get-Content "backend/package.json" -Raw
    $backendHasBuild = $packageContent -match '"build"'
    $backendHasStart = $packageContent -match '"start"'
    
    if (-not $backendHasBuild) {
        Write-Host "❌ Backend missing 'build' script" -ForegroundColor Red
        $errorOccurred = $true
    }
    if (-not $backendHasStart) {
        Write-Host "❌ Backend missing 'start' script" -ForegroundColor Red
        $errorOccurred = $true
    }
    if ($backendHasBuild -and $backendHasStart) {
        Write-Host "✓ Backend scripts configured correctly" -ForegroundColor Green
    }
} else {
    Write-Host "❌ Backend package.json not found" -ForegroundColor Red
    $errorOccurred = $true
}
Write-Host ""

# Check frontend configuration
Write-Host "✓ Validating frontend configuration..." -ForegroundColor Green
if (Test-Path "frontend/package.json") {
    $packageContent = Get-Content "frontend/package.json" -Raw
    $frontendHasBuild = $packageContent -match '"build"'
    
    if (-not $frontendHasBuild) {
        Write-Host "❌ Frontend missing 'build' script" -ForegroundColor Red
        $errorOccurred = $true
    } else {
        Write-Host "✓ Frontend scripts configured correctly" -ForegroundColor Green
    }
} else {
    Write-Host "❌ Frontend package.json not found" -ForegroundColor Red
    $errorOccurred = $true
}
Write-Host ""

# Check Zoho Catalyst configuration
Write-Host "✓ Validating Zoho Catalyst configuration..." -ForegroundColor Green
if (Test-Path "catalyst.yaml") {
    Write-Host "✓ catalyst.yaml found" -ForegroundColor Green
} else {
    Write-Host "❌ catalyst.yaml not found" -ForegroundColor Red
    $errorOccurred = $true
}
Write-Host ""

# Check for old deployment configs
Write-Host "⚠️  Checking for old deployment configurations..." -ForegroundColor Yellow
$hasOldRender = Test-Path "backend/render.yaml"
$hasOldVercel = Test-Path "frontend/vercel.json"

if ($hasOldRender) {
    Write-Host "❌ Found old render.yaml in backend. Please remove it." -ForegroundColor Red
    $errorOccurred = $true
}
if ($hasOldVercel) {
    Write-Host "❌ Found old vercel.json in frontend. Please remove it." -ForegroundColor Red
    $errorOccurred = $true
}
if (-not $hasOldRender -and -not $hasOldVercel) {
    Write-Host "✓ No old deployment configs found" -ForegroundColor Green
}
Write-Host ""

# Check Prisma schema
Write-Host "✓ Validating Prisma configuration..." -ForegroundColor Green
if (Test-Path "backend/prisma/schema.prisma") {
    Write-Host "✓ Prisma schema found" -ForegroundColor Green
} else {
    Write-Host "❌ Prisma schema not found" -ForegroundColor Red
    $errorOccurred = $true
}
Write-Host ""

# Summary
Write-Host "=================================================="
if ($errorOccurred) {
    Write-Host "❌ Validation failed! Please fix the issues above." -ForegroundColor Red
    exit 1
} else {
    Write-Host "✅ All validation checks passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Set environment variables in Zoho Catalyst:"
    Write-Host "   - DATABASE_URL"
    Write-Host "   - FRONTEND_ORIGIN"
    Write-Host "   - VITE_API_URL"
    Write-Host "   - OPENAI_API_KEY (optional)"
    Write-Host ""
    Write-Host "2. Review CATALYST_DEPLOYMENT.md for detailed instructions"
    Write-Host ""
    Write-Host "3. Commit and push to main branch to trigger deployment:"
    Write-Host "   git add ."
    Write-Host "   git commit -m 'Deploy to Zoho Catalyst'"
    Write-Host "   git push origin main"
    Write-Host ""
    Write-Host "=================================================="
}
