-- Allow retaking photos: update submission rows and delete old storage files.
-- 001 already creates these policies on fresh projects; drop-then-create keeps
-- this file safe to run either way.

drop policy if exists "Anyone can update submissions" on public.submissions;
create policy "Anyone can update submissions"
  on public.submissions
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anyone can delete submission photos" on storage.objects;
create policy "Anyone can delete submission photos"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'submissions');

grant update on public.submissions to anon, authenticated;
