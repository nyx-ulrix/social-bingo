# Social Bingo — Admin Dashboard

Protected admin dashboard for event organizers to monitor the live Social Bingo game.

## Features

- **Scoreboard** — live leaderboard with winner detection; winners sorted to top with gold highlighting
- **Winners** — dedicated panel listing everyone who completed a bingo line
- **Photo gallery** — filter by group, player, tile, or winners only; lightbox for full-size review
- **Player detail** — 5×5 board with gold highlights on winning line tiles
- **Group downloads** — download all photos for a suballiance group as a ZIP
- **Realtime** — scoreboard, gallery, and win status refresh on new submissions
- **Auth** — Supabase email/password login for organizers

## Shared logic from player app

Copied/adapted from the player repo:

| File | Purpose |
|------|---------|
| `src/lib/bingoWin.ts` | 12 winning lines, win detection |
| `src/lib/normalizeDisplayName.ts` | Lowercase name matching |
| `src/lib/suballianceNumber.ts` | Group number normalization (`01` → `1`) |
| `src/types/database.ts` | Supabase types |

## Prerequisites

Use the same Supabase project as the player app. Run migrations in order:

```
../social bingo/supabase/migrations/001_initial.sql
../social bingo/supabase/migrations/002_allow_retake.sql
../social bingo/supabase/migrations/003_players.sql
../social bingo/supabase/migrations/004_suballiance_number.sql
../social bingo/supabase/migrations/006_dashboard_winners.sql   # optional SQL view
```

Win detection runs **client-side** using the same rules as the player app. Migration 006 adds an optional `player_scores_with_win` view but is not required.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` with your Supabase project URL and anon/publishable key.

### Create an organizer account

1. Supabase → **Authentication → Users** → **Add user**
2. Use those credentials on the dashboard login screen

## Run locally

```bash
npm run dev
```

## Deploy to Vercel

Separate Vercel project from the player app. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`), then redeploy.

## Not included yet (phase 2)

- **CSV export** — manifest download via Edge Function with service role key
- **Admin-only RLS** — coordinated policy changes with the player app

## Tech stack

- React + TypeScript + Vite
- Tailwind CSS
- Supabase (Postgres, Storage, Realtime, Auth)
- React Router + JSZip
