# Quick Deploy Guide to Vercel

## 🚀 Fastest Way to Deploy

### Step 1: Deploy Backend to Railway (5 minutes)

1. Go to [railway.app](https://railway.app) and sign up (free)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. In project settings:
   - Set **Root Directory** to `server`
   - Add environment variable:
     - `FRONTEND_URL` = `http://localhost:3000,https://your-app.vercel.app` (update after Step 2)
5. Railway will auto-deploy and give you a URL like: `https://your-app.railway.app`
6. Copy this URL - you'll need it for Step 2

### Step 2: Deploy Frontend to Vercel (5 minutes)

1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click "New Project" → Import your GitHub repository
3. Configure:
   - **Root Directory**: `client`
   - **Framework Preset**: Next.js (auto-detected)
4. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL` = `https://your-app.railway.app/api`
   - `NEXT_PUBLIC_SOCKET_URL` = `https://your-app.railway.app` (optional, auto-detected)
5. Click "Deploy"
6. Copy your Vercel URL (e.g., `https://your-app.vercel.app`)

### Step 3: Update Backend CORS (2 minutes)

1. Go back to Railway dashboard
2. Add/Update environment variable:
   - `FRONTEND_URL` = `http://localhost:3000,https://your-app.vercel.app`
3. Railway will automatically redeploy

### Step 4: Test Your Deployment

1. Visit your Vercel URL
2. Register a new account
3. Test all features!

## ✅ That's It!

Your app is now live on:
- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-app.railway.app`

## 🔧 Troubleshooting

**CORS Errors?**
- Make sure `FRONTEND_URL` in Railway includes your Vercel URL
- Format: `http://localhost:3000,https://your-app.vercel.app`

**Socket.io Not Working?**
- Check that `NEXT_PUBLIC_API_URL` is set correctly in Vercel
- The socket URL is auto-detected from the API URL

**Files Not Loading?**
- Make sure your Railway backend URL is correct
- Check that files are being uploaded to `server/uploads/`

## 📝 Environment Variables Summary

**Vercel (Frontend)**:
```
NEXT_PUBLIC_API_URL=https://your-app.railway.app/api
```

**Railway (Backend)**:
```
FRONTEND_URL=http://localhost:3000,https://your-app.vercel.app
JWT_SECRET=your-random-secret-string
PORT=5000 (auto-set by Railway)
```

## 🎉 All Free Services!

- ✅ Vercel: Free hosting for Next.js
- ✅ Railway: Free tier for backend
- ✅ SQLite: Free database (included)
- ✅ Local file storage: Free (included)

No credit card required!

