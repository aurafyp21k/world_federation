# Supabase Setup Guide

This guide will help you set up Supabase for the World Federation application.

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up for a free account (no credit card required)
3. Click "New Project"
4. Fill in:
   - **Name**: World Federation (or any name you prefer)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose the closest region to your users
5. Click "Create new project"
6. Wait for the project to be created (takes 1-2 minutes)

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (under "Project URL")
   - **Service Role Key** (under "Project API keys" → "service_role" key) - **Keep this secret!**
   - **Anon Key** (under "Project API keys" → "anon" key)

## Step 3: Create Database Tables

1. In your Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the contents of `server/supabase-setup.sql`
4. Click "Run" to execute the SQL
5. You should see "Success. No rows returned"

## Step 4: Set Environment Variables

Create a `.env` file in the `server` folder (or add to your existing `.env`):

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
JWT_SECRET=your-random-secret-key-here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**Important**: 
- Replace `your-project-id` with your actual Supabase project ID
- Replace `your-service-role-key-here` with your Service Role Key
- Generate a random string for `JWT_SECRET` (you can use: `openssl rand -base64 32`)

## Step 5: Install Dependencies

```bash
cd server
npm install
```

This will install `@supabase/supabase-js` which is needed for Supabase integration.

## Step 6: Test the Setup

1. Start your server:
   ```bash
   npm run dev:server
   ```

2. You should see: "Supabase client initialized" in the console

3. Try registering a new user through the frontend

## Troubleshooting

### Error: "Missing Supabase environment variables"
- Make sure your `.env` file is in the `server` folder
- Check that `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set correctly
- Restart your server after adding environment variables

### Error: "relation does not exist"
- Make sure you ran the SQL setup script in Supabase SQL Editor
- Check that all tables were created (go to **Table Editor** in Supabase dashboard)

### Error: "permission denied"
- Make sure you're using the **Service Role Key** (not the anon key) for server-side operations
- Service Role Key bypasses Row Level Security (RLS)

## Database Structure

After setup, you should have these tables:

1. **users** - Stores user accounts
2. **notes** - Stores notes (public and private)
3. **chat_messages** - Stores chat messages

## Row Level Security (RLS)

RLS is enabled but bypassed when using the Service Role Key. If you want to use RLS with user authentication, you'll need to:
1. Use Supabase Auth instead of JWT
2. Use the anon key with proper RLS policies
3. This is more complex but more secure

For now, using the Service Role Key is fine for a private/internal application.

## Free Tier Limits

Supabase free tier includes:
- 500 MB database storage
- 2 GB bandwidth
- 50,000 monthly active users
- Unlimited API requests

This should be more than enough for the World Federation application!

## Migration from SQLite

If you had data in SQLite:
1. Export your SQLite data
2. Import it into Supabase using the SQL Editor or CSV import
3. Make sure to convert IDs to UUIDs if needed

## Need Help?

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com

