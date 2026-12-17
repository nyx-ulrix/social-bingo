-- Per-player boards: players table, submissions.player_id, player_scores view.
-- Reconstructed from the app code (src/types/database.ts, usePlayer, findPlayer,
-- useLeaderboards, dashboard hooks): this migration was applied to the live
-- project by hand and never committed.

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  -- stored lowercase/trimmed by the client (normalizeDisplayName)
  display_name text not null check (length(trim(display_name)) > 0),
  -- digits only, leading zeros stripped by the client ("01" -> "1")
  suballiance_number text not null check (suballiance_number ~ '^[0-9]+$'),
  created_at timestamptz not null default now(),
  -- one board per name within a suballiance; the client treats 23505 as "sign back in"
  unique (display_name, suballiance_number)
);

alter table public.players enable row level security;

create policy "Anyone can read players"
  on public.players for select to anon, authenticated using (true);

create policy "Anyone can register as a player"
  on public.players for insert to anon, authenticated with check (true);

grant select, insert on public.players to anon, authenticated;

-- Submissions now belong to a player. Rows from the old shared board have no owner.
alter table public.submissions
  add column if not exists player_id uuid references public.players (id) on delete cascade;
delete from public.submissions where player_id is null;
alter table public.submissions alter column player_id set not null;

-- One photo per player per tile; retakes update the row (002_allow_retake).
create unique index if not exists submissions_player_tile_key
  on public.submissions (player_id, tile_id);

-- Leaderboard / scoreboard source for both apps.
create or replace view public.player_scores
with (security_invoker = on) as
select
  p.id as player_id,
  p.display_name,
  p.suballiance_number,
  p.created_at as joined_at,
  count(s.id)::int as tiles_completed,
  max(s.captured_at) as last_submission_at
from public.players p
left join public.submissions s on s.player_id = p.id
group by p.id;

grant select on public.player_scores to anon, authenticated;

-- Realtime: the player leaderboard and the organizer dashboard subscribe to these.
alter publication supabase_realtime add table public.submissions, public.players;
