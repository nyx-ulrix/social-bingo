# Troubleshooting and FAQ

## "Supabase is not configured"

The build had no `VITE_SUPABASE_URL` or key. Locally: create `.env` at the repo root (not in `dashboard/`) and restart `npm run dev`. On a host: set the variables, then **rebuild**; Vite bakes them in at build time, so adding them without a new build does nothing.

## The camera does not open

- Phones only allow the camera over HTTPS. `http://192.168.x.x:5173` will not work; use the deployed site or an HTTPS tunnel.
- The browser may have blocked the permission: tap the lock/site icon and allow the camera, then reload.
- In-app browsers (Instagram, WhatsApp) often block `getUserMedia`. The app then shows **Open Camera**, which uses the phone's own camera through a file input. Opening the link in Safari/Chrome is better.
- "Camera is not ready yet": wait a second after the preview appears, then capture.

## "Photo is too large"

The limit is 5 MB. Captures from the in-app camera are well under that; it can happen with the file-picker fallback on high-resolution phones. Retake, or lower the camera resolution.

## Upload fails with "new row violates row-level security policy"

A migration is missing. Run `001`–`003` (see [setup.md](setup.md#2-run-the-migrations)). For storage errors, check the `submissions` bucket exists and is public.

## "Your session expired. Please sign in again"

The player's row is gone (an organizer deleted it, or the database was reset). Join again with the same name and group to get a new board.

## Two people with the same name in one group

They would share a board, because name + group is the identity. Ask one of them to add a surname or initial.

## A player says they won but the dashboard disagrees

Both apps now build the board from the player id with the same code, so they should always agree. Things to check: the dashboard was built from the same commit as the player app (`npm run build:all` builds both together), all 25 tiles are active, and the browser is not on a stale cached build (hard refresh). A deployment from before December 2026 used per-phone random layouts and can disagree; redeploy.

## The leaderboard or gallery does not update live

Realtime needs `players` and `submissions` in the `supabase_realtime` publication (`003_players.sql` adds them). Without it the pages still update after your own actions and on **Refresh**.

## The dashboard shows a blank page or 404 on refresh

The host is not falling back to `dashboard/index.html` for paths under `/dashboard/`. See the rewrite rules in [deployment.md](deployment.md).

## Running the dashboard on its own

`npm run dev:dashboard` serves it at `/dashboard/` on the next free port (usually `http://localhost:5174/dashboard/` when the player app is on 5173). Install its dependencies first with `npm install --prefix dashboard`.

## Can organizers delete photos from the dashboard?

No; use the Supabase Table Editor and Storage browser (see [running-an-event.md](running-an-event.md#remove-a-bad-photo-or-player)).

## Is player data private?

Not strongly: players have no accounts and the photo bucket is public. Fine for a one-off event among people who know each other; see [database.md](database.md#row-level-security) for how to harden it.

## Does it use any AI APIs or paid keys?

No. The only external service is Supabase, reached with its public anon key.
