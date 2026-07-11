-- Allow retaking photos: update submission rows and delete old storage files

create policy "Anyone can update submissions"
  on public.submissions
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "Anyone can delete submission photos"
  on storage.objects
  for delete
  to anon, authenticated
  using (bucket_id = 'submissions');

grant update on public.submissions to anon, authenticated;
