# Social Bingo

A mobile-first React app for photo-verified social bingo. Players see a 5×5 grid of prompts — tap a tile to open the camera, take a photo, and upload it to Supabase.

## Features

- Full-screen 5×5 bingo grid (mobile-optimized)
- Name entry on first visit — each device is a separate player (stored in localStorage)
- Tap tile → camera capture → upload to Supabase Storage
- Per-player progress — your board is independent from other devices
- Retake photos — replaces your previous photo for that tile
- Realtime updates for your own submissions

## Admin dashboard

See [`docs/dashboard-brief.md`](docs/dashboard-brief.md) for the full copy-paste brief to build the scoreboard + photo gallery dashboard.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. In **Project Settings → API**, copy your **Project URL** and **anon/public key**

### 3. Run the database migration

In the Supabase **SQL Editor**, run each migration in order:

```
supabase/migrations/001_initial.sql
supabase/migrations/002_allow_retake.sql   # skip if already included in 001
supabase/migrations/003_players.sql
supabase/migrations/004_suballiance_number.sql
supabase/migrations/005_normalize_suballiance_numbers.sql
```

This creates tables, storage bucket, RLS policies, 25 seeded prompts, per-player support, and a `player_scores` view for the dashboard.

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
