# Organizer dashboard

A sign-in-only web app for the people running the event. It lives in [`dashboard/`](../dashboard/) and is served at `/dashboard/` next to the player app. It started as its own repo (`social-bingo-dashboard`) and was merged here with its full git history.

![Scoreboard](media/screenshots/dashboard-02-scoreboard.png)

## Signing in

Organizer accounts are Supabase Auth users (see [setup.md, step 5](setup.md#5-create-an-organizer-login)). There is no sign-up form. Sign out from the top-right button.

## Pages

### Scoreboard (`/dashboard/`)

Every player with their group, tiles completed and last activity. Winners are on top in gold, ordered by when they won. Pick a group to see only that group and to show **Download group photos**, which zips every photo from that group in the browser (JSZip) with file names built from the player and prompt. Click a name to open their board.

### Winners (`/dashboard/winners`)

Players who completed a line, ranked by win time, with the line type (horizontal, vertical, diagonal) and their score when they won.

![Winners](media/screenshots/dashboard-03-winners.png)

### Gallery (`/dashboard/gallery`)

All photos, newest first. Filter by group, player, tile and "winners only"; sort newest or oldest. Click a photo for the lightbox with player, group, prompt and time; Esc or a click outside closes it.

![Gallery](media/screenshots/dashboard-04-gallery.png)

### Player detail (`/dashboard/players/:id`)

The player's board in the same order they see on their phone (the dashboard rebuilds it from the player id, see [architecture.md](architecture.md#board-layout)), with their photos and the winning line in gold. Click a photo to enlarge.

## Live updates

The scoreboard, win map, gallery and player pages subscribe to Supabase Realtime and refresh when photos or players are added. The scoreboard, winners and gallery pages also have a **Refresh** button.

## Running it

```bash
npm install --prefix dashboard   # once
npm run dev:dashboard            # from the repo root
```

It reads the root `.env` (same `VITE_SUPABASE_URL` and anon key as the player app). Production: `npm run build:all` builds it into `dist/dashboard/`; see [deployment.md](deployment.md).

## Shared code with the player app

| File | Shared how |
|---|---|
| `src/lib/boardLayout.ts` | Imported directly from the player app |
| `lib/bingoWin.ts` | Copy of the player app's file (12 lines, win checks) |
| `lib/normalizeDisplayName.ts`, `lib/suballianceNumber.ts` | Copies: name and group matching |
| `types/database.ts` | Copy plus `GallerySubmission` |

## Not built (ideas from the original brief)

- CSV export of submissions (would need an Edge Function holding the service-role key, never the browser)
- Organizer-only RLS (see the trade-off in [database.md](database.md#row-level-security))
- Deleting players or photos from the dashboard: done in the Supabase Table Editor instead
