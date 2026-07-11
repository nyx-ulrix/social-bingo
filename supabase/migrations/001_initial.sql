-- bingo_tiles: 25 prompts for the shared board
create table if not exists public.bingo_tiles (
  id uuid primary key default gen_random_uuid(),
  position int not null unique check (position between 1 and 25),
  prompt_text text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- submissions: one row per photo capture
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  tile_id uuid not null references public.bingo_tiles (id) on delete cascade,
  storage_path text not null,
  captured_at timestamptz not null default now()
);

create index if not exists submissions_tile_id_idx on public.submissions (tile_id);

alter table public.bingo_tiles enable row level security;
alter table public.submissions enable row level security;

-- anon can read active tiles
create policy "Anyone can read active tiles"
  on public.bingo_tiles
  for select
  to anon, authenticated
  using (is_active = true);

-- anon can read and insert submissions
create policy "Anyone can read submissions"
  on public.submissions
  for select
  to anon, authenticated
  using (true);

create policy "Anyone can insert submissions"
  on public.submissions
  for insert
  to anon, authenticated
  with check (true);

create policy "Anyone can update submissions"
  on public.submissions
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- storage bucket for photos
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', true)
on conflict (id) do nothing;

-- storage policies
create policy "Anyone can upload submission photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'submissions');

create policy "Anyone can read submission photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'submissions');

create policy "Anyone can delete submission photos"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'submissions');

-- seed 25 networking bingo prompts
insert into public.bingo_tiles (position, prompt_text) values
  (1, 'Take a selfie with someone wearing red'),
  (2, 'Find someone who traveled abroad this year'),
  (3, 'Meet someone who speaks three or more languages'),
  (4, 'Take a photo with someone from a different department'),
  (5, 'Find someone who has a pet'),
  (6, 'Selfie with someone wearing glasses'),
  (7, 'Meet someone born in a different country'),
  (8, 'Photo with someone who plays a musical instrument'),
  (9, 'Find someone who has run a marathon'),
  (10, 'Take a photo with the tallest person in the room'),
  (11, 'Meet someone who loves cooking'),
  (12, 'Selfie with someone wearing a hat'),
  (13, 'Find someone who has been to five or more countries'),
  (14, 'Photo with someone who has a unique hobby'),
  (15, 'Meet someone who started at the company this year'),
  (16, 'Take a photo with someone who has twins in their family'),
  (17, 'Find someone who can do a handstand or cartwheel'),
  (18, 'Selfie with someone wearing sneakers'),
  (19, 'Meet someone who has a tattoo'),
  (20, 'Photo with someone who reads sci-fi or fantasy'),
  (21, 'Find someone who has met a celebrity'),
  (22, 'Take a photo with someone who volunteers'),
  (23, 'Meet someone who has a side business'),
  (24, 'Selfie with someone who has the same birthday month as you'),
  (25, 'Group photo with three new people you just met')
on conflict (position) do nothing;

-- expose tables to the Supabase Data API
grant select on public.bingo_tiles to anon, authenticated;
grant select, insert, update on public.submissions to anon, authenticated;
