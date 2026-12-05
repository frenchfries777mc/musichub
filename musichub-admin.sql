-- Musichub 관리: 곡 정보(이름·장르·설명) 수정과 곡 추가를 총괄 개발자 계정(ff_devs role='owner')만 할 수 있게 해요.
create table if not exists public.mh_tracks (
  id text primary key,
  title text,
  game text,
  descr text,
  genre text,
  moods text[],
  dur numeric,
  size bigint,
  file text,
  peaks int[],
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.mh_tracks enable row level security;
drop policy if exists mh_tracks_read on public.mh_tracks;
create policy mh_tracks_read on public.mh_tracks for select using (true);
drop policy if exists mh_tracks_write on public.mh_tracks;
create policy mh_tracks_write on public.mh_tracks for all
  using (exists (select 1 from public.ff_devs d where d.user_id = auth.uid() and d.role = 'owner'))
  with check (exists (select 1 from public.ff_devs d where d.user_id = auth.uid() and d.role = 'owner'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('musichub', 'musichub', true, 52428800, array['audio/mpeg'])
on conflict (id) do nothing;
drop policy if exists musichub_files_write on storage.objects;
create policy musichub_files_write on storage.objects for all
  using (bucket_id = 'musichub' and exists (select 1 from public.ff_devs d where d.user_id = auth.uid() and d.role = 'owner'))
  with check (bucket_id = 'musichub' and exists (select 1 from public.ff_devs d where d.user_id = auth.uid() and d.role = 'owner'));
