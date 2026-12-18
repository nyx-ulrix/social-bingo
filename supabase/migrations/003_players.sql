-- Per-player boards: players table, submissions.player_id, player_scores view.
-- During the event this was run by hand on the live project and never committed;
-- this file was rebuilt from the app code and checked against the live schema
-- (Dec 2026). It is idempotent: safe on a fresh project and on one that already
-- has these objects.

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  -- stored lowercase/trimmed by the client (normalizeDisplayName)
  display_name text not null,
  -- digits only, leading zeros stripped by the client ("01" -> "1")
  suballiance_number text not null,
  created_at timestamptz not null default now()
);

-- one board per name within a suballiance; the client treats 23505 as "sign back in"
create unique index if not exists players_name_suballiance_unique
  on public.players (display_name, suballiance_number);
create index if not exists players_suballiance_number_idx
  on public.players (suballiance_number);

alter table public.players enable row level security;

drop policy if exists "Anyone can read players" on public.players;
create policy "Anyone can read players"
  on public.players for select to anon, authenticated using (true);

drop policy if exists "Anyone can create players" on public.players;
create policy "Anyone can create players"
  on public.players for insert to anon, authenticated with check (true);

grant select, insert on public.players to anon, authenticated;

-- Submissions now belong to a player. Rows from the old shared board have no owner.
alter table public.submissions
  add column if not exists player_id uuid references public.players (id) on delete cascade;
delete from public.submissions where player_id is null;
alter table public.submissions alter column player_id set not null;

-- One photo per player per tile; retakes update the row (002_allow_retake).
create unique index if not exists submissions_player_tile_unique
  on public.submissions (player_id, tile_id);
create index if not exists submissions_player_id_idx
  on public.submissions (player_id);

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
group by p.id, p.display_name, p.suballiance_number, p.created_at
order by count(s.id)::int desc, max(s.captured_at) desc nulls last;

grant select on public.player_scores to anon, authenticated;

-- Realtime: the player leaderboard and the organizer dashboard subscribe to these.
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and tablename = 'submissions') then
    alter publication supabase_realtime add table public.submissions;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and tablename = 'players') then
    alter publication supabase_realtime add table public.players;
  end if;
end $$;
