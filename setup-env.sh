#!/bin/bash

echo "🚀 Quick Vercel Environment Setup"
echo "================================"

echo "📋 Setting up environment variables..."

# Set correct environment variables
vercel env add DATABASE_URL --value "postgresql://postgres:kiburuta1@localhost:5432/amaninext"
vercel env add NEXTAUTH_SECRET --value "nextauth-secret-2024-secure-key-amaninext-church-app"
vercel env add NEXTAUTH_URL --value "https://amaninext.vercel.app"

echo "✅ Environment variables set!"
echo ""
echo "⚠️  IMPORTANT NEXT STEPS:"
echo "1. Replace DATABASE_URL with a cloud database (Supabase recommended)"
echo "2. Set up Gmail App Password for SMTP"
echo "3. Redeploy: vercel --prod"


#