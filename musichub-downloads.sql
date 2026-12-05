-- Musichub 다운로드 수: 곡마다 받은 횟수를 세요. 누구나 읽을 수 있고, 올리는 건 mh_dl 함수로만 돼요.
create table if not exists public.mh_downloads (
  track_id text primary key,
  n bigint not null default 0
);
alter table public.mh_downloads enable row level security;
drop policy if exists mh_downloads_read on public.mh_downloads;
create policy mh_downloads_read on public.mh_downloads for select using (true);
create or replace function public.mh_dl(p_id text) returns void
language plpgsql security definer set search_path = public as $f$
begin
  if p_id is null or p_id !~ '^[a-z0-9-]{1,80}$' then return; end if;
  insert into public.mh_downloads (track_id, n) values (p_id, 1)
  on conflict (track_id) do update set n = public.mh_downloads.n + 1;
end $f$;
grant execute on function public.mh_dl(text) to anon, authenticated;
