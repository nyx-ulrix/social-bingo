# Database reference

Both apps use one Supabase project. The schema lives in [`supabase/migrations/`](../supabase/migrations/); TypeScript types for it are in [`src/types/database.ts`](../src/types/database.ts) (player app) and [`dashboard/src/types/database.ts`](../dashboard/src/types/database.ts) (same, plus the gallery join type).

```mermaid
erDiagram
  players ||--o{ submissions : "takes"
  bingo_tiles ||--o{ submissions : "answered by"
  players {
    uuid id PK
    text display_name "lowercase, trimmed"
    text suballiance_number "digits, no leading zeros"
    timestamptz created_at
  }
  bingo_tiles {
    uuid id PK
    int position "1-25, unique; 13 = centre"
    text prompt_text
    bool is_active
    timestamptz created_at
  }
  submissions {
    uuid id PK
    uuid player_id FK
    uuid tile_id FK
    text storage_path "player/tile/timestamp.jpg"
    timestamptz captured_at
  }
```

## Tables

### `players`

One row per person (per name + group). Created by the player app on first join.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, also the seed for that player's board order |
| `display_name` | `text` | Stored lowercased and trimmed (`normalizeDisplayName`); shown title-cased |
| `suballiance_number` | `text` | Digits only, leading zeros stripped (`"01"` → `"1"`) |
| `created_at` | `timestamptz` | Join time; the leaderboard's tie-breaker before the first photo |

Unique on `(display_name, suballiance_number)`. When an insert hits that constraint (Postgres error `23505`) the app looks the player up and signs in to the existing board instead.

### `bingo_tiles`

The 25 prompts every board is made of.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `position` | `int` | 1–25, unique. Position 13 is the centre tile on every board |
| `prompt_text` | `text` | The prompt shown on the tile |
| `is_active` | `boolean` | Only active tiles are readable (RLS). Keep all 25 active: the shuffle needs exactly 25 |
| `created_at` | `timestamptz` | |

### `submissions`

One photo per player per tile.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `player_id` | `uuid` | → `players.id`, `on delete cascade` |
| `tile_id` | `uuid` | → `bingo_tiles.id`, `on delete cascade` |
| `storage_path` | `text` | Object key in the `submissions` bucket: `<player_id>/<tile_id>/<epoch ms>.jpg` |
| `captured_at` | `timestamptz` | Set on insert, bumped on retake; used for win time |

Unique on `(player_id, tile_id)`. A retake updates the existing row and deletes the old file. An insert that fails with `23503` (foreign key) means the player was deleted; the app sends them back to sign-in.

## View: `player_scores`

| Column | Source |
|---|---|
| `player_id`, `display_name`, `suballiance_number` | `players` |
| `joined_at` | `players.created_at` |
| `tiles_completed` | count of the player's submissions |
| `last_submission_at` | latest `captured_at` |

Created `with (security_invoker = on)`, so it obeys the same RLS as the tables. The player app ranks from it (within the group and overall); the dashboard's scoreboard reads it too. Win state is not stored: both apps compute it (see [architecture.md](architecture.md#win-detection)).

## Storage

Bucket `submissions`, **public**: anyone with the URL can view a photo, which is how both apps show them (`getPublicUrl`). Uploads are JPEG, max 5 MB (checked in the app).

## Row Level Security

Players have no login, so the anon key does everything a player needs:

| Object | anon / authenticated may |
|---|---|
| `bingo_tiles` | select active rows |
| `players` | select, insert |
| `submissions` | select, insert, update |
| storage `submissions` | upload, read, delete |

Organizers sign in, but their `authenticated` role has the same rights; the dashboard only reads.

**Known trade-off.** This is an honour-system game for one event: someone with the anon key and some curiosity could read every row or overwrite another player's photo. Hardening options, if this is reused at a larger scale: Supabase anonymous sign-ins so each phone has an `auth.uid()`, then policies like `player_id = auth.uid()` on insert/update and a storage policy on the path prefix; a private bucket with signed URLs for the dashboard.

## Realtime

`003_players.sql` adds `players` and `submissions` to the `supabase_realtime` publication. Channels used:

| App | Channel | Listens to |
|---|---|---|
| Player | `submissions-<playerId>` | own submissions |
| Player | `leaderboard-updates` | all submissions, new players |
| Dashboard | `dashboard-scores`, `dashboard-wins`, `dashboard-gallery` | submissions, players |
| Dashboard | `dashboard-player-<playerId>` | that player's submissions |

Every app also refetches after its own writes, so it still works if Realtime is off.

## Migrations

| File | Summary |
|---|---|
| `001_initial.sql` | Tiles, submissions, bucket, policies, 25 starter prompts, grants |
| `002_allow_retake.sql` | Update/delete policies for retakes (idempotent) |
| `003_players.sql` | Players, `player_id`, unique photo per tile, `player_scores`, realtime |
| `004_replace_prompts.sql` | Event-specific prompts, updated by position so ids survive |
| `005_reset_leaderboard.sql` | `delete from submissions` (reset; destructive) |

`003_players.sql` was run by hand in the Supabase SQL editor during the event and never committed. It was rebuilt from the application code in December 2026, then checked against the restored live project (Cirrus-Bingo): same columns, unique indexes, policies and view. It is idempotent, so it is safe on that project or a fresh one. Two other hand-run scripts named in the old READMEs (`004_suballiance_number`, `005_normalize_suballiance_numbers`) are folded into it, and the optional `006_dashboard_winners` view was never needed because wins are computed in the browser.

### Live project notes (December 2026)

Checked on 2026-12-18 by playing a full game with the real player app against the restored project, then removing the test player.

- **Phone and dashboard agree.** The test player's top row on the phone matched the board the dashboard code rebuilds from the database, and both found the same winning line.
- **Realtime was off during the event.** The `supabase_realtime` publication had no tables, so both apps only updated by refetching. `players` and `submissions` were added on 2026-12-18 and realtime now delivers changes.
- **The live project lacks the storage SELECT policy** (`"Anyone can read submission photos"` in `001_initial.sql`). Without it Supabase Storage cannot see objects to delete them, so a retake left the old file in the bucket (the row itself was updated correctly). Running that policy from `001_initial.sql` makes retakes clean up again; orphaned files are the bucket objects not named in `submissions.storage_path`.
- **The event's own boards do not match the current code.** During the event each phone kept a random layout; the current code seeds the layout from the player id. For the 211 players from the event, the dashboard's winners are computed on the seeded layout, which is not what they saw. New games are consistent.
