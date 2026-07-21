alter table public.habit_logs add column photo_url text;

insert into storage.buckets (id, name, public)
values ('habit-photos', 'habit-photos', true)
on conflict (id) do nothing;

create policy "habit_photos_insert_own" on storage.objects for insert
  with check (bucket_id = 'habit-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "habit_photos_update_own" on storage.objects for update
  using (bucket_id = 'habit-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "habit_photos_delete_own" on storage.objects for delete
  using (bucket_id = 'habit-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "habit_photos_select_all" on storage.objects for select
  using (bucket_id = 'habit-photos');
