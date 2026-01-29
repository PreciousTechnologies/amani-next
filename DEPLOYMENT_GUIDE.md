# Vercel Deployment Guide

## Prerequisites
1. Create a [Vercel account](https://vercel.com) if you don't have one
2. Install Vercel CLI: `npm i -g vercel`
3. Have a PostgreSQL database ready (we'll use Supabase for this guide)

## Database Setup (Supabase)
1. Go to [Supabase](https://supabase.com) and create a new project
2. Once created, go to Settings > Database
3. Copy the connection string (it looks like: `postgresql://postgres:[password]@[host]:5432/postgres`)
4. Replace `[password]` with your actual database password

## Environment Variables Setup
Create these environment variables in Vercel dashboard or during deployment:

### Required Variables:
```
DATABASE_URL=your_supabase_connection_string
NEXTAUTH_URL=https://your-vercel-app-url.vercel.app
NEXTAUTH_SECRET=your_secret_key_here
```

### Optional Variables (if using email features):
```
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
```

### Generate NEXTAUTH_SECRET:
Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## Deployment Steps

### Method 1: Vercel CLI (Recommended)
1. Open terminal in your project directory
2. Login to Vercel: `vercel login`
3. Deploy: `vercel`
4. Follow the prompts:
   - Link to existing project? **N**
   - Project name: **amaninext** (or your preferred name)
   - Directory: **./** (current directory)
5. Add environment variables: `vercel env add`
6. Add each required environment variable one by one
7. Redeploy with environment variables: `vercel --prod`

### Method 2: GitHub Integration
1. Push your code to GitHub
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "New Project"
4. Import your GitHub repository
5. Configure project:
   - Framework Preset: **Next.js**
   - Root Directory: **./**
   - Build Command: `npm run build`
   - Install Command: `npm install`
6. Add environment variables in the Environment Variables section
7. Click "Deploy"

## Database Migration
After deployment, run the database migration:

1. In your Supabase SQL Editor, run the contents of `database/schema.sql`
2. Or use Prisma migrate:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

## Post-Deployment Checklist
- [ ] App loads successfully
- [ ] Database connection works
- [ ] Authentication system works
- [ ] File uploads work (check upload directory permissions)
- [ ] All API routes respond correctly

## Troubleshooting

### Build Errors
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify TypeScript types are correct

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check if database allows connections from Vercel's IP ranges
- Ensure database is not sleeping (common with free tiers)

### Authentication Issues
- Verify NEXTAUTH_URL matches your deployed URL
- Check NEXTAUTH_SECRET is set and secure
- Ensure callback URLs are configured correctly

## Performance Optimization
Your app is already configured with:
- ✅ Next.js App Router
- ✅ Image optimization
- ✅ Static file serving
- ✅ API route optimization

## Monitoring
- Use Vercel Analytics for performance monitoring
- Check Vercel Function logs for API issues
- Monitor database usage in Supabase dashboard

## Support
If you encounter issues:
1. Check Vercel deployment logs
2. Review Supabase database logs
3. Verify all environment variables are set correctly
