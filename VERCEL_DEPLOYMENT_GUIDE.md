# 🚀 Vercel Deployment Guide for FarmWise Agricultural AI

## 📋 Prerequisites

Before deploying, ensure you have:
- ✅ GitHub account
- ✅ Vercel account (sign up at https://vercel.com)
- ✅ Clerk account (https://clerk.com) for authentication
- ✅ MongoDB Atlas account (https://mongodb.com/cloud/atlas)
- ✅ Gemini API key (https://ai.google.dev)
- ✅ Backend API deployed (Railway, Render, or other service)

---

## 🎯 Step-by-Step Deployment

### **Step 1: Push Your Code to GitHub**

```bash
# Initialize git (if not already done)
git init
git add .
git commit -m "Prepare for Vercel deployment"

# Add remote and push
git remote add origin https://github.com/YOUR_USERNAME/project_4gri.git
git branch -M main
git push -u origin main
```

---

### **Step 2: Deploy Backend APIs First**

Your frontend needs these backend services running:

#### **Option A: Deploy Backend to Railway**

1. Go to https://railway.app
2. Create new project from GitHub repo
3. Select `backend/api/api_server_mongodb.py`
4. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://...
   GEMINI_API_KEY=your_key
   PORT=8001
   ```
5. Deploy and note the URL (e.g., `https://your-backend.railway.app`)

#### **Option B: Deploy Backend to Render**

1. Go to https://render.com
2. Create new Web Service
3. Root Directory: `backend`
4. Build Command: `pip install -r requirements.txt`
5. Start Command: `uvicorn api.api_server_mongodb:app --host 0.0.0.0 --port $PORT`
6. Add environment variables (same as above)

---

### **Step 3: Connect Vercel to GitHub**

1. **Go to Vercel Dashboard**: https://vercel.com/dashboard
2. **Click "Add New Project"**
3. **Import your GitHub repository**: `project_4gri`
4. **Configure Project**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`

---

### **Step 4: Configure Environment Variables in Vercel**

Go to **Project Settings → Environment Variables** and add:

#### **Clerk Authentication**
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
CLERK_SECRET_KEY=sk_live_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/
```

**How to get Clerk keys:**
1. Go to https://dashboard.clerk.com
2. Select your application
3. Go to **API Keys** section
4. Copy **Publishable Key** and **Secret Key**
5. ⚠️ **Important**: Use **Live** keys for production, not **Test** keys

#### **MongoDB**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/farmwise?retryWrites=true&w=majority
```

**How to get MongoDB URI:**
1. Go to https://cloud.mongodb.com
2. Select your cluster
3. Click **Connect → Connect your application**
4. Copy the connection string
5. Replace `<password>` with your actual password
6. Replace `myFirstDatabase` with `farmwise`

#### **Gemini AI**
```env
GEMINI_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXX
```

**How to get Gemini API key:**
1. Go to https://ai.google.dev
2. Click **Get API Key**
3. Create new API key
4. Copy the key

#### **Backend API URLs**
```env
NEXT_PUBLIC_API_URL=https://your-backend.railway.app
NEXT_PUBLIC_DISEASE_API_URL=https://your-disease-backend.railway.app
```

Replace with your actual deployed backend URLs.

---

### **Step 5: Configure Vercel Project Settings**

#### **In vercel.json** (already updated):
```json
{
  "buildCommand": "cd frontend && npm install && npm run build",
  "outputDirectory": "frontend/.next",
  "framework": "nextjs",
  "installCommand": "cd frontend && npm install",
  "devCommand": "cd frontend && npm run dev"
}
```

#### **Update Clerk Settings**

1. Go to Clerk Dashboard → **Your Application**
2. Navigate to **Paths** section
3. Update URLs to your Vercel domain:
   ```
   Home URL: https://your-project.vercel.app
   Sign-in URL: https://your-project.vercel.app/sign-in
   Sign-up URL: https://your-project.vercel.app/sign-up
   Redirect URL: https://your-project.vercel.app
   ```

---

### **Step 6: Deploy!**

1. **Click "Deploy"** in Vercel dashboard
2. Vercel will:
   - Install dependencies
   - Build your Next.js app
   - Deploy to production
3. Wait 2-5 minutes for deployment
4. You'll get a URL like: `https://project-4gri.vercel.app`

---

## 🔧 Post-Deployment Configuration

### **1. Update Backend CORS Settings**

In your backend (`api_server_mongodb.py`), add Vercel domain to CORS:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-project.vercel.app",  # Add this
        "https://your-project-*.vercel.app"  # For preview deployments
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Redeploy backend after this change.

### **2. Update MongoDB Network Access**

1. Go to MongoDB Atlas → **Network Access**
2. Click **Add IP Address**
3. Select **Allow Access from Anywhere** (0.0.0.0/0)
4. Or add Vercel's IP ranges (recommended for security)

### **3. Test Your Deployment**

Visit your Vercel URL and test:
- ✅ Sign in / Sign up works
- ✅ Dashboard loads
- ✅ Fertilizer prediction works (API calls successful)
- ✅ Disease detection works
- ✅ No console errors

---

## 🐛 Troubleshooting

### **Issue: Build Fails with "Module not found"**

**Solution:**
```bash
cd frontend
npm install
npm run build
```
Check if build works locally first.

### **Issue: Environment variables not loading**

**Solution:**
1. Check spelling in Vercel dashboard
2. Ensure `NEXT_PUBLIC_` prefix for client-side variables
3. Redeploy after adding variables

### **Issue: API calls failing (CORS errors)**

**Solution:**
1. Check backend CORS settings (see above)
2. Verify `NEXT_PUBLIC_API_URL` in Vercel environment variables
3. Ensure backend is deployed and accessible

### **Issue: Clerk authentication not working**

**Solution:**
1. Verify Clerk domain settings match Vercel URL
2. Check Clerk keys (use **Live** keys, not Test)
3. Ensure redirect URLs are correct in Clerk dashboard

### **Issue: MongoDB connection timeout**

**Solution:**
1. Check MongoDB URI format
2. Verify Network Access allows Vercel IPs
3. Test connection string with MongoDB Compass locally

### **Issue: 404 on routes**

**Solution:**
1. Check `next.config.js` configuration
2. Ensure all pages are in `frontend/src/app/` directory
3. Clear Vercel cache and redeploy

---

## 🔄 Continuous Deployment

Vercel automatically redeploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Update feature"
git push origin main
```

Vercel will:
1. Detect the push
2. Build and deploy automatically
3. Run preview deployments for branches

---

## 📊 Monitoring & Analytics

### **Enable Vercel Analytics**

1. Go to Project Settings → **Analytics**
2. Enable **Web Analytics**
3. View real-time traffic and performance

### **Enable Error Tracking**

Consider integrating:
- **Sentry**: https://sentry.io
- **LogRocket**: https://logrocket.com

Add to `frontend/src/app/layout.tsx`:
```typescript
import * as Sentry from "@sentry/nextjs"

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
})
```

---

## 🔒 Security Best Practices

### **1. Use Environment Variables Properly**

- ✅ **NEVER** commit `.env.local` to Git
- ✅ Use `NEXT_PUBLIC_` only for non-sensitive client data
- ✅ Keep API keys and secrets server-side only

### **2. Enable HTTPS Only**

Vercel provides HTTPS by default. Ensure:
```javascript
// In next.config.js
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          }
        ]
      }
    ]
  }
}
```

### **3. Set Up Rate Limiting**

For API routes in Next.js:
```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Add rate limiting logic
  const response = NextResponse.next()
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  return response
}
```

---

## 🎨 Custom Domain Setup

### **1. Add Custom Domain in Vercel**

1. Go to Project Settings → **Domains**
2. Click **Add Domain**
3. Enter your domain: `farmwise.com`

### **2. Configure DNS**

Add these records in your domain registrar:

**For Apex Domain (farmwise.com):**
```
Type: A
Name: @
Value: 76.76.21.21
```

**For WWW Subdomain (www.farmwise.com):**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### **3. Wait for DNS Propagation**

- Usually takes 5-60 minutes
- Check status: https://dnschecker.org

---

## 📈 Performance Optimization

### **1. Enable Edge Functions**

Add to `vercel.json`:
```json
{
  "functions": {
    "frontend/src/app/api/**/*.ts": {
      "runtime": "edge"
    }
  }
}
```

### **2. Configure Caching**

In `next.config.js`:
```javascript
const nextConfig = {
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          }
        ],
      },
    ]
  },
}
```

### **3. Use Image Optimization**

Vercel automatically optimizes images. Use Next.js Image component:
```tsx
import Image from 'next/image'

<Image src="/logo.png" alt="Logo" width={200} height={100} />
```

---

## 💾 Backup & Rollback

### **Rollback to Previous Deployment**

1. Go to Vercel Dashboard → **Deployments**
2. Find previous successful deployment
3. Click **⋯** → **Promote to Production**

### **Backup Environment Variables**

1. Export from Vercel CLI:
```bash
npm i -g vercel
vercel env pull .env.production
```

2. Store securely (1Password, etc.)

---

## 📝 Deployment Checklist

Before going live:

- [ ] All environment variables set in Vercel
- [ ] Clerk keys updated to **Live** mode
- [ ] MongoDB allows Vercel IPs
- [ ] Backend deployed and accessible
- [ ] CORS configured on backend
- [ ] Custom domain configured (optional)
- [ ] Test sign in/sign up flow
- [ ] Test all API endpoints
- [ ] Check mobile responsiveness
- [ ] Set up error tracking
- [ ] Enable analytics
- [ ] Test all features end-to-end
- [ ] Review security headers
- [ ] Document any known issues

---

## 🆘 Support & Resources

- **Vercel Documentation**: https://vercel.com/docs
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **Clerk on Vercel**: https://clerk.com/docs/deployments/vercel
- **Vercel Community**: https://github.com/vercel/vercel/discussions

---

## 🎉 You're Live!

Once deployed, your FarmWise Agricultural AI platform will be accessible at:
```
https://your-project.vercel.app
```

Share with users and monitor performance!

**Last Updated:** November 6, 2025  
**Status:** ✅ Ready for Production Deployment
