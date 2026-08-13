#!/bin/bash
# Zoho Catalyst - Pre-deployment Validation Script
# Run this script before pushing to main branch to validate deployment readiness

set -e

echo "🔍 LogBeacon - Zoho Catalyst Deployment Validation"
echo "=================================================="
echo ""

# Check Node.js version
echo "✓ Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ required. Current: $(node -v)"
    exit 1
fi
echo "✓ Node.js version: $(node -v)"
echo ""

# Check backend configuration
echo "✓ Validating backend configuration..."
if [ ! -f "backend/package.json" ]; then
    echo "❌ Backend package.json not found"
    exit 1
fi

# Check if backend has required scripts
if ! grep -q '"build"' backend/package.json; then
    echo "❌ Backend missing 'build' script"
    exit 1
fi

if ! grep -q '"start"' backend/package.json; then
    echo "❌ Backend missing 'start' script"
    exit 1
fi

echo "✓ Backend scripts configured correctly"
echo ""

# Check frontend configuration
echo "✓ Validating frontend configuration..."
if [ ! -f "frontend/package.json" ]; then
    echo "❌ Frontend package.json not found"
    exit 1
fi

if ! grep -q '"build"' frontend/package.json; then
    echo "❌ Frontend missing 'build' script"
    exit 1
fi

echo "✓ Frontend scripts configured correctly"
echo ""

# Check Zoho Catalyst configuration
echo "✓ Validating Zoho Catalyst configuration..."
if [ ! -f "catalyst.yaml" ]; then
    echo "❌ catalyst.yaml not found"
    exit 1
fi

echo "✓ catalyst.yaml found"
echo ""

# Check for old deployment configs
echo "⚠️  Checking for old deployment configurations..."
if [ -f "backend/render.yaml" ]; then
    echo "❌ Found old render.yaml in backend. Please remove it."
    exit 1
fi

if [ -f "frontend/vercel.json" ]; then
    echo "❌ Found old vercel.json in frontend. Please remove it."
    exit 1
fi

echo "✓ No old deployment configs found"
echo ""

# Check Prisma schema
echo "✓ Validating Prisma configuration..."
if [ ! -f "backend/prisma/schema.prisma" ]; then
    echo "❌ Prisma schema not found"
    exit 1
fi

echo "✓ Prisma schema found"
echo ""

# Check git status
echo "✓ Checking git status..."
if [ -z "$(git config --get user.name)" ]; then
    echo "⚠️  Git user.name not configured"
fi

if [ -z "$(git config --get user.email)" ]; then
    echo "⚠️  Git user.email not configured"
fi

echo "✓ Git configured"
echo ""

# Summary
echo "=================================================="
echo "✅ All validation checks passed!"
echo ""
echo "Next steps:"
echo "1. Set environment variables in Zoho Catalyst:"
echo "   - DATABASE_URL"
echo "   - FRONTEND_ORIGIN"
echo "   - VITE_API_URL"
echo "   - OPENAI_API_KEY (optional)"
echo ""
echo "2. Review CATALYST_DEPLOYMENT.md for detailed instructions"
echo ""
echo "3. Commit and push to main branch to trigger deployment:"
echo "   git add ."
echo "   git commit -m 'Deploy to Zoho Catalyst'"
echo "   git push origin main"
echo ""
echo "=================================================="
