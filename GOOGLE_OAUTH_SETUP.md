# Google OAuth Setup Guide

## 🚀 Google OAuth Integration Complete!

Your app now supports **Google OAuth 2.0** sign-in alongside the existing email/password authentication.

## 📋 Setup Steps

### 1. Create Google OAuth Credentials

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Create a new project** or select an existing one
3. **Enable Google+ API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it
4. **Create OAuth 2.0 credentials**:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - For development: `http://localhost:3000/api/auth/callback/google`
     - For production: `https://yourdomain.com/api/auth/callback/google`
   - Copy the **Client ID** and **Client Secret**

### 2. Add Environment Variables

#### For Local Development (.env file):
```bash
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
```

#### For Vercel Deployment:
```bash
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET
```

### 3. Test the Integration

1. **Start your development server**:
   ```bash
   npm run dev
   ```

2. **Go to sign-in page**: http://localhost:3000/auth/signin

3. **Click "Continue with Google"** button

4. **Sign in with your Google account**

## 🔧 How It Works

### Database Changes:
- **Account model**: Stores OAuth provider data
- **Session model**: Manages user sessions
- **VerificationToken model**: For email verification
- **User model**: Updated with optional password (OAuth users don't need passwords)

### Authentication Flow:
1. User clicks "Continue with Google"
2. Redirected to Google OAuth
3. Google returns user profile data
4. System creates/links user account automatically
5. User is signed in and redirected to dashboard

### User Experience:
- **New users**: Automatically registered with MEMBER role
- **Existing users**: Can link Google account to existing profile
- **Role assignment**: New OAuth users get MEMBER role by default
- **Profile data**: Google name and email are used to create the account

## 🎯 Features Added:

✅ **Google Sign-in Button** on sign-in page
✅ **OAuth Account Linking** in database
✅ **Session Management** for OAuth users
✅ **Automatic User Creation** for new Google users
✅ **Role-based Access** (new users get MEMBER role)
✅ **Seamless Integration** with existing auth system

## 🔒 Security Features:

- **Secure OAuth Flow** using NextAuth.js
- **Token Management** with automatic refresh
- **Session Security** with JWT tokens
- **CSRF Protection** built-in
- **State Parameter** protection against attacks

## 🚀 Deployment Ready:

Your app is now ready for deployment with Google OAuth support!

### Vercel Environment Variables:
```bash
DATABASE_URL=your_database_url
NEXTAUTH_SECRET=your_secret
NEXTAUTH_URL=https://your-app.vercel.app
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Database Migration:
The OAuth tables have been created and are ready for production.

## 🐛 Troubleshooting:

### Common Issues:
1. **"Invalid OAuth callback"**: Check redirect URIs in Google Console
2. **"Client ID not found"**: Verify GOOGLE_CLIENT_ID in environment
3. **Database errors**: Ensure migration was applied
4. **Session issues**: Check NEXTAUTH_SECRET is set

### Debug Mode:
Add to your `.env` for debugging:
```bash
NEXTAUTH_DEBUG=true
```

## 📚 Next Steps:

1. ✅ **Set up Google OAuth credentials**
2. ✅ **Add environment variables**
3. ✅ **Test the integration**
4. 🔄 **Deploy to Vercel** (if not done yet)
5. 🔄 **Test production OAuth flow**

Your church management system now supports modern OAuth authentication! 🎉
