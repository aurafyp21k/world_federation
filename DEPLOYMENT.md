# Deployment Guide for Vercel

This guide covers deploying the World Federation app to Vercel. Since Vercel is optimized for frontend/serverless, we have two deployment options.

## Option A: Frontend on Vercel + Backend on Railway/Render (Recommended)

This is the easiest option and requires minimal code changes.

### Step 1: Deploy Backend to Railway (Free)

1. **Sign up for Railway**: Go to [railway.app](https://railway.app) and sign up (free tier available)

2. **Create a new project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo" (or upload the `server` folder)

3. **Configure the project**:
   - Set root directory to `server`
   - Railway will auto-detect Node.js

4. **Add environment variables** (if needed):
   - `PORT` (Railway sets this automatically)
   - `JWT_SECRET` (generate a random string)

5. **Deploy**: Railway will automatically deploy and give you a URL like `https://your-app.railway.app`

6. **Update CORS in server**:
   - Update `server/server.js` to allow your Vercel domain

### Step 2: Deploy Frontend to Vercel

1. **Install Vercel CLI** (optional):
   ```bash
   npm i -g vercel
   ```

2. **Deploy from Vercel Dashboard**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Set **Root Directory** to `client`
   - Set **Framework Preset** to "Next.js"

3. **Add Environment Variables**:
   - `NEXT_PUBLIC_API_URL` = `https://your-backend-url.railway.app/api`

4. **Deploy**: Click "Deploy"

### Step 3: Update Frontend API URL

Update `client/lib/api.js` to use environment variable (already done).

### Step 4: Update CORS Settings

Update `server/server.js` to allow your Vercel domain:

```javascript
const io = socketIo(server, {
  cors: {
    origin: ["http://localhost:3000", "https://your-app.vercel.app"],
    methods: ["GET", "POST"]
  }
});
```

---

## Option B: Full Vercel Deployment (Serverless)

This converts the backend to Vercel serverless functions. **Note**: Socket.io real-time features will need to use polling or a service like Pusher.

### Changes Required:

1. **Database**: Switch from SQLite to a cloud database (Supabase, PlanetScale, or MongoDB Atlas - all have free tiers)
2. **File Storage**: Use Cloudinary (free tier) or Vercel Blob Storage
3. **API Routes**: Convert Express routes to Next.js API routes
4. **Socket.io**: Replace with polling or Pusher for real-time chat

Would you like me to implement Option B? It requires more refactoring but keeps everything on Vercel.

---

## Quick Deploy Commands

### Option A (Recommended):

```bash
# 1. Deploy backend to Railway
cd server
# Follow Railway CLI instructions or use their dashboard

# 2. Deploy frontend to Vercel
cd client
vercel
# Or use Vercel dashboard
```

### Environment Variables Needed:

**Vercel (Frontend)**:
- `NEXT_PUBLIC_API_URL` = Your Railway backend URL

**Railway (Backend)**:
- `JWT_SECRET` = Random secret string
- `PORT` = Set automatically by Railway

---

## Alternative Free Backend Hosting

If Railway doesn't work, try these free alternatives:

1. **Render** ([render.com](https://render.com))
   - Free tier available
   - Similar to Railway

2. **Fly.io** ([fly.io](https://fly.io))
   - Free tier available
   - Good for Node.js apps

3. **Cyclic** ([cyclic.sh](https://cyclic.sh))
   - Free tier available
   - Serverless Node.js

---

## File Storage Options (if needed)

If you need cloud file storage:

1. **Cloudinary** (Free tier: 25GB)
   - Sign up at [cloudinary.com](https://cloudinary.com)
   - Free tier includes image/video storage

2. **Vercel Blob Storage** (if using Option B)
   - Integrated with Vercel
   - Pay-as-you-go pricing

---

## Database Options (if switching from SQLite)

1. **Supabase** (Free tier: 500MB)
   - PostgreSQL database
   - Sign up at [supabase.com](https://supabase.com)

2. **PlanetScale** (Free tier: 5GB)
   - MySQL database
   - Sign up at [planetscale.com](https://planetscale.com)

3. **MongoDB Atlas** (Free tier: 512MB)
   - MongoDB database
   - Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

---

## Recommended Setup

For the easiest deployment with minimal changes:

1. ✅ **Frontend**: Deploy to Vercel
2. ✅ **Backend**: Deploy to Railway (keeps SQLite and file storage working)
3. ✅ **Update**: CORS settings and API URL

This keeps your current code structure and uses all free services!

