# Running an event: how-to guides

## Change the prompts

Edit `prompt_text` in Supabase → **Table Editor → bingo_tiles**, or write a migration like [`004_replace_prompts.sql`](../supabase/migrations/004_replace_prompts.sql) that updates by `position`. Rules:

- Keep exactly 25 active tiles with positions 1–25; the board needs all of them.
- Position 13 is always the centre of every board. Make it the free space (or any prompt you want everyone to share).
- Updating text keeps the tile ids, so photos already taken stay attached. Deleting a tile deletes its photos (`on delete cascade`).

## Rehearse, then reset

Run a test round with the organizers, then clear it:

1. SQL Editor → run [`005_reset_leaderboard.sql`](../supabase/migrations/005_reset_leaderboard.sql) (`delete from submissions`). This cannot be undone.
2. Optionally `delete from players;` too, so testers have to join again (their phones will show "session expired" and go back to the join screen).
3. Storage keeps the old photo files. Empty the `submissions` bucket from **Storage** if you want them gone.

Boards do not change on reset: a player's board comes from their id. A new player row gives a new board.

## Get players in

Put the player URL on a QR code. Tell people to:

- use their real name and their group number,
- allow the camera (it opens on the front camera for selfies with the other person; ↻ switches),
- tap a done tile to retake.

## Watch and pick winners

Keep the dashboard's **Winners** page on a laptop or projector. It updates live and ranks by the time each player's line was completed, so the first entry is the first to finish.

## Remove a bad photo or player

Supabase → **Table Editor**: delete the `submissions` row (and the file under **Storage → submissions → player id**). Deleting a `players` row removes all their submissions; their phone goes back to the join screen next time it loads.

## Export photos

Per group: Scoreboard → choose the group → **Download group photos** (ZIP). Everything: Supabase Storage → `submissions` bucket → download, or use the Supabase CLI.

## After the event

Pause the Supabase project to stop usage, or delete the photos if you promised attendees you would. The bucket is public, so anyone with a photo URL can open it until then.
