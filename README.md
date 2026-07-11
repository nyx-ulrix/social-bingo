# Social Bingo

A mobile-first React app for photo-verified social bingo. Players see a 5×5 grid of prompts — tap a tile to open the camera, take a photo, and upload it to Supabase.

## Features

- Full-screen 5×5 bingo grid (mobile-optimized)
- Tap tile → camera capture → upload to Supabase Storage
- Shared board: completed tiles update for everyone
- Realtime updates when new photos are submitted

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In **Project Settings → API**, copy your **Project URL** and **anon/public key**

### 3. Run the database migration

In the Supabase **SQL Editor**, paste and run the contents of:

```
supabase/migrations/001_initial.sql
```

This creates the `bingo_tiles` and `submissions` tables, storage bucket, RLS policies, and seeds 25 networking prompts.

### 4. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

You can use either `VITE_SUPABASE_PUBLISHABLE_KEY` (new Supabase keys) or `VITE_SUPABASE_ANON_KEY` (legacy anon key). Both names work.

### 5. Run locally

```bash
npm run dev
```

Open the URL shown (usually `http://localhost:5173`). Camera access works on `localhost` without HTTPS.

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add environment variables (names must match exactly — include the `VITE_` prefix):
   - `VITE_SUPABASE_URL` — your project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` **or** `VITE_SUPABASE_ANON_KEY`
4. **Redeploy** after saving env vars. Vite bakes these into the build at deploy time, so adding vars alone is not enough — trigger a new deployment.

**Important:** Camera access on phones requires HTTPS. Vercel provides this automatically on your production URL.

## Editing bingo prompts

Use the Supabase **Table Editor** → `bingo_tiles` to edit prompt text. Each row has a `position` (1–25) and `prompt_text`.

## Tech stack

- React + TypeScript + Vite
- Supabase (Postgres + Storage + Realtime)
- Mobile-first CSS (safe-area insets, touch targets)
