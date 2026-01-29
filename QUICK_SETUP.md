# Quick Environment Setup Guide

## 🚨 URGENT: Set Environment Variables

Your Vercel deployment failed because you need to add environment variables. Here's how:

### Method 1: Using Vercel CLI (Recommended)

Run these commands in your terminal:

```bash
# Add DATABASE_URL
vercel env add DATABASE_URL

# Add NEXTAUTH_SECRET
vercel env add NEXTAUTH_SECRET

# Add NEXTAUTH_URL (use your Vercel app URL)
vercel env add NEXTAUTH_URL
```

### Method 2: Using Vercel Dashboard
1. Go to https://vercel.com/dashboard
2. Find your "amaninext" project
3. Go to Settings > Environment Variables
4. Add these variables:

| Name | Value | Environment |
|------|--------|-------------|
| `DATABASE_URL` | Your database connection string | Production, Preview, Development |
| `NEXTAUTH_SECRET` | Generate with: `openssl rand -base64 32` | Production, Preview, Development |
| `NEXTAUTH_URL` | Your Vercel app URL (e.g., https://amaninext.vercel.app) | Production, Preview |

### 🎯 Quick Setup Values:

1. **DATABASE_URL**: 
   - If you don't have a database yet, create one at https://supabase.com
   - Format: `postgresql://postgres:[password]@[host]:5432/postgres`

2. **NEXTAUTH_SECRET**: 
   - Generate a secure secret: `openssl rand -base64 32`
   - Or use this temporary one: `your-super-secret-jwt-secret-change-me`

3. **NEXTAUTH_URL**: 
   - Use your Vercel deployment URL
   - Example: `https://amaninext.vercel.app`

### 🔧 After Adding Variables:

1. Redeploy your app: `vercel --prod`
2. Your app should work properly

### 🗄️ Database Setup (if needed):

1. Go to https://supabase.com
2. Create new project
3. Go to Settings > Database
4. Copy connection string
5. Use it as your DATABASE_URL
