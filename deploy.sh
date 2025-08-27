#!/bin/bash

echo "🚀 Amani Church Management App - Vercel Deployment"
echo "=================================================="

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

echo "✅ Vercel CLI found"

# Login to Vercel
echo "🔐 Logging in to Vercel..."
vercel login

# Deploy to Vercel
echo "📦 Deploying to Vercel..."
vercel

echo "🎉 Deployment completed!"
echo ""
echo "📋 Next Steps:"
echo "1. Set up your database (Supabase recommended)"
echo "2. Add environment variables in Vercel dashboard"
echo "3. Run database migrations"
echo "4. Test your deployment"
echo ""
echo "📖 See DEPLOYMENT_GUIDE.md for detailed instructions"
