# Architecture

## Layout of the repo

```
social-bingo/
├── src/                      player app (Vite root = repo root)
│   ├── App.tsx               join screen ↔ board
│   ├── components/
│   │   ├── PlayerNamePrompt  name + group form
│   │   ├── BingoGrid         board, header, win state
│   │   ├── BingoTile         one tile (photo thumbnail when done)
│   │   ├── CameraCapture     getUserMedia camera, capture, upload, retake
│   │   ├── LeaderboardBar    rank in group and overall
│   │   └── WinOverlay        "You won!" card
│   ├── hooks/                usePlayer, useBingoTiles, useSubmissions, useLeaderboards
│   └── lib/
│       ├── boardLayout.ts    seeded board order (shared with the dashboard)
│       ├── tileShuffle.ts    tiles → display tiles using boardLayout
│       ├── bingoWin.ts       the 12 lines, win checks
│       ├── findPlayer.ts     sign back in by name + group
│       └── …                 name / group normalisation, localStorage cache
├── dashboard/                organizer dashboard (own package.json, Vite base /dashboard/)
│   └── src/
│       ├── pages/            Login, Scoreboard, Winners, Gallery, PlayerDetail
│       ├── components/       Layout, ProtectedRoute, PlayerBoard, PhotoCard, PhotoLightbox, …
│       ├── hooks/            useAuth, useScoreboard, usePlayerWinMap, useGallery, usePlayerBoard
│       └── lib/              playerWinStatus, scoreboardSort, downloadGroupPhotos, …
├── supabase/migrations/      SQL schema (see database.md)
├── deploy/deployer.json      self-hosted Deployer manifest
└── vercel.json               Vercel build + SPA rewrites for both apps
```

The two apps keep separate `package.json` files (the dashboard adds Tailwind, React Router and JSZip). The root `build:all` script builds both into one `dist/`.

## Data flow: taking a photo

```mermaid
sequenceDiagram
  actor P as Player
  participant A as Player app
  participant S as Supabase Storage
  participant DB as Postgres
  participant R as Realtime
  participant D as Dashboard
  P->>A: tap tile
  A->>A: getUserMedia (front camera)
  P->>A: Capture
  A->>A: draw video frame to canvas → JPEG blob (≤ 5 MB)
  A->>S: upload player/tile/time.jpg
  alt first photo for this tile
    A->>DB: insert submissions row
  else retake
    A->>DB: update storage_path, captured_at
    A->>S: delete old file
  end
  A->>A: refetch submissions + leaderboard
  DB-->>R: change event
  R-->>D: refresh scoreboard, wins, gallery
  R-->>A: other players' leaderboards refresh
```

If the database write fails, the uploaded file is removed again so storage does not collect orphans.

## Board layout

Every player gets their own board order, and the dashboard has to show the same order and agree on who won. [`src/lib/boardLayout.ts`](../src/lib/boardLayout.ts) does this without storing anything:

1. Sort the 25 tiles by `position`.
2. Hash the player id with FNV-1a into a 32-bit seed.
3. Fisher–Yates shuffle the 24 non-centre tiles with a mulberry32 PRNG from that seed.
4. Put the centre tile (position 13, "Free space") back at index 12.

Same id in, same board out, on any device. The player app uses it through `tileShuffle.ts`; the dashboard imports the same file (`../../../src/lib/boardLayout`; its Vite config allows the parent folder), so the two can never drift apart. `npm test` checks the rules above.

> History: the first version kept a random layout in each phone's `localStorage`. The dashboard could not see it and judged wins on the unshuffled order, so its Winners list could disagree with what players saw on their phones. The seeded layout fixes that.

## Win detection

[`bingoWin.ts`](../src/lib/bingoWin.ts) lists the 12 lines on a 5×5 grid (5 rows, 5 columns, 2 diagonals) as board positions 1–25.

- **Player app:** completed tiles → their positions on the player's board → `findWinningLines`. Any line shows the win card and highlights the line.
- **Dashboard:** `fetchPlayerWinMap` loads all tiles and submissions once, rebuilds each player's board with `boardLayout`, and runs the same check. A player's **win time** is the earliest moment any of their lines became complete (the latest `captured_at` inside that line, minimum over lines). Winners are ranked by that time, then by score.

Nothing about wins is stored in the database, so changing the rules needs no migration.

## Player identity

There are no player accounts. `players.id` is cached in `localStorage` (`social_bingo_player_id` and friends). On load the app checks the id still exists; if an organizer deleted the player, the cache is cleared and the join screen explains why. Typing the same name and group on another phone signs in to the same board. Names are matched case-insensitively and group numbers ignore leading zeros, in both apps.

## Dashboard routing and auth

React Router with `basename = import.meta.env.BASE_URL` (`/dashboard/`). `useAuth` wraps `supabase.auth` (session restore + `onAuthStateChange`); `ProtectedRoute` sends signed-out visitors to `/dashboard/login`. Organizers are created by hand in Supabase Auth.

## Leaderboards

- **Player app:** reads `player_scores`, sorts by tiles completed, then by most recent activity, and shows the player's rank in their group and overall ("Cirrus Leaderboard").
- **Dashboard scoreboard:** winners first (by win time), then everyone else by tiles completed, then latest photo.

## Keyboard and accessibility

Tiles are buttons with labels like `Tile 7: Is left-handed (tap to retake photo)`. Esc closes the camera (not while uploading), the win card and the dashboard's photo lightbox. The camera's close button and flip button have accessible names.
