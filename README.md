# Social Bingo

A photo-verified social bingo game for live events. Players open the web app on their phone, get their own shuffled 5×5 board of icebreaker prompts ("Has a pet", "Is left-handed", "Owns a pair of Crocs"), and mark a tile by photographing the person who fits it. Organizers watch a live scoreboard, winners list and photo gallery on a separate dashboard. Built for an event ("Cirrus") with players split into numbered sub-alliance groups.

This repo is a small monorepo: the **player app** lives at the root, the **organizer dashboard** in [`dashboard/`](dashboard/), and both share one Supabase project and the schema in [`supabase/migrations/`](supabase/migrations/).

> **Skills demonstrated:** TypeScript, React 19, Vite, Tailwind CSS, Supabase (Postgres, Row Level Security, Storage, Realtime, Auth), browser camera APIs (`getUserMedia`, canvas capture), deterministic seeded shuffling shared across two apps, realtime leaderboards, client-side ZIP export (JSZip), mobile-first CSS, monorepo build and static deployment.

<p align="center">
  <img src="docs/media/player-demo.gif" alt="Player joins, photographs five tiles in a row and gets BINGO" width="260">
  &nbsp;&nbsp;
  <img src="docs/media/dashboard-demo.gif" alt="Organizer dashboard: scoreboard, winners, gallery and a player's board" width="520">
</p>

Full recordings: [player (MP4)](docs/media/player-demo.mp4) · [dashboard (MP4)](docs/media/dashboard-demo.mp4). The demo runs against a mocked Supabase backend with made-up players.

## Contents

- [How it works](#how-it-works)
- [Architecture](#architecture)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [Documentation](#documentation)

## How it works

1. A player opens the app, types their name and sub-alliance (group) number. That creates a `players` row; the id is cached in `localStorage`, so each phone is one player and typing the same name + group again signs back in to the same board.
2. The board is the 25 prompts from `bingo_tiles`, shuffled with a seed made from the player's id. The "Free space" always stays in the centre. Every player gets a different board, and anyone who knows the player id (the dashboard) can rebuild exactly the same one.
3. Tapping a tile opens the camera. The capture is drawn to a canvas, uploaded as a JPEG to the `submissions` storage bucket, and recorded as a `submissions` row. Tapping a done tile retakes the photo and replaces the old file.
4. Five in a row, column or diagonal wins: the app shows a "You won!" card, and the dashboard's winners list picks the player up, ranked by the time the winning line was completed.
5. Both apps subscribe to Supabase Realtime, so leaderboards, the scoreboard and the gallery update as photos come in.

## Architecture

```mermaid
flowchart LR
  subgraph Phones["Player phones"]
    P["Player app (/)<br/>React + Vite<br/>camera, board, leaderboard"]
  end
  subgraph Desk["Organizer laptop"]
    D["Dashboard (/dashboard/)<br/>React + Router + Tailwind<br/>scoreboard, winners, gallery, ZIP"]
  end
  L["src/lib/boardLayout.ts<br/>seeded board order"]
  subgraph SB["Supabase project"]
    DB[("Postgres<br/>players, bingo_tiles,<br/>submissions, player_scores view<br/>+ RLS")]
    ST[("Storage<br/>submissions bucket (public)")]
    RT{{"Realtime<br/>postgres_changes"}}
    AU["Auth<br/>organizer email/password"]
  end
  P -- "anon key: REST insert/select" --> DB
  P -- "upload JPEG" --> ST
  D -- "signed-in reads" --> DB
  D -- "public photo URLs" --> ST
  D -- "sign in" --> AU
  DB -- "submissions / players changes" --> RT
  RT --> P
  RT --> D
  L -.-> P
  L -.-> D
```

Both apps are static single-page apps. There is no server of our own: the browser talks to Supabase directly with the public anon key, and Row Level Security in the migrations decides what that key may do. Details in [docs/architecture.md](docs/architecture.md).

## Features

**Player app** (mobile-first, `/`)
- Join with name + sub-alliance number; names are case-insensitive and `01` / `1` count as the same group
- Personal shuffled 5×5 board with the free space fixed in the centre
- In-app camera with front/back switch (front by default, for selfies with the other person), plus a file-input fallback when `getUserMedia` is blocked
- Retake any photo; the old file is deleted from storage
- Live rank within your sub-alliance and across the whole event
- BINGO detection on all 12 lines with a win card; Esc or "Keep playing" closes it
- "Switch player" to hand the phone to someone else; expired sessions (deleted players) are detected and sent back to sign-in

**Organizer dashboard** (`/dashboard/`)
- Supabase email/password sign-in; every page behind a protected route
- Scoreboard: winners first by win time, then by tiles completed; group filter
- Winners: who finished a line, when, which kind of line and their score at the time
- Gallery: filter by group, player, tile or winners only; newest/oldest; lightbox with Esc to close
- Player detail: the player's board in the same order they see it, winning line in gold
- Download every photo of a group as a ZIP, with readable file names
- Realtime refresh on new photos and players

## Screenshots

| Join | Board | Camera | Bingo |
|---|---|---|---|
| ![Join](docs/media/screenshots/player-01-join.png) | ![Board](docs/media/screenshots/player-02-board.png) | ![Camera](docs/media/screenshots/player-03-camera.png) | ![Bingo](docs/media/screenshots/player-04-bingo.png) |

| Scoreboard | Winners |
|---|---|
| ![Scoreboard](docs/media/screenshots/dashboard-02-scoreboard.png) | ![Winners](docs/media/screenshots/dashboard-03-winners.png) |
| **Gallery** | **Player board** |
| ![Gallery](docs/media/screenshots/dashboard-04-gallery.png) | ![Player](docs/media/screenshots/dashboard-06-player.png) |

## Tech stack

| Area | Player app | Dashboard |
|---|---|---|
| UI | React 19, TypeScript, hand-written mobile CSS | React 19, TypeScript, Tailwind CSS 4, React Router 7 |
| Build | Vite 8 | Vite 8 (`base: /dashboard/`) |
| Data | `@supabase/supabase-js` 2 | `@supabase/supabase-js` 2, JSZip |
| Backend | Supabase Postgres + RLS, Storage, Realtime | + Supabase Auth |
| Lint | oxlint | oxlint |

## Quick start

You need Node 20+ (Node 23+ for `npm test`) and a Supabase project.

```bash
npm install
cp .env.example .env          # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev                   # player app on http://localhost:5173
npm run dev:dashboard         # dashboard on http://localhost:5174/dashboard/ (in a second terminal)
```

First time? Run the SQL migrations and create an organizer login: step by step in [docs/setup.md](docs/setup.md). The dashboard reads the same root `.env`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Player app dev server |
| `npm run dev:dashboard` | Dashboard dev server (installs nothing; run `npm install --prefix dashboard` once) |
| `npm run build` | Type-check and build the player app into `dist/` |
| `npm run build:dashboard` | Install dashboard deps and build it into `dist/dashboard/` |
| `npm run build:all` | Both: one static site, player at `/`, dashboard at `/dashboard/` |
| `npm test` | Checks the seeded board layout (`src/lib/boardLayout.test.ts`) |
| `npm run lint` | oxlint over both apps |

## Deployment

`npm run build:all` produces one static folder, `dist/`. Any static host works as long as unknown paths fall back to the right `index.html`:

- `/dashboard/*` → `dist/dashboard/index.html`
- everything else → `dist/index.html`

[`vercel.json`](vercel.json) does this for Vercel and [`deploy/deployer.json`](deploy/deployer.json) describes it for the self-hosted Deployer. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before building; they are baked into the bundle. The service-role key is never used. See [docs/deployment.md](docs/deployment.md).

## Documentation

| Doc | For |
|---|---|
| [docs/setup.md](docs/setup.md) | Tutorial: Supabase project, migrations, env, first run, organizer login |
| [docs/running-an-event.md](docs/running-an-event.md) | How-to guides: edit prompts, reset, export photos, end the event |
| [docs/dashboard.md](docs/dashboard.md) | Organizer dashboard guide (was `dashboard/README.md`) |
| [docs/architecture.md](docs/architecture.md) | Code map, data flow, board layout, win detection, realtime |
| [docs/database.md](docs/database.md) | Schema reference: tables, view, storage, RLS, migrations |
| [docs/deployment.md](docs/deployment.md) | Vercel, Deployer, other static hosts |
| [docs/troubleshooting.md](docs/troubleshooting.md) | Troubleshooting and FAQ |

The dashboard was built in its own repo (`social-bingo-dashboard`) and merged here under `dashboard/` with its full history.
