-- 1) 루프 가능 곡 표시
alter table public.mh_tracks add column if not exists loop boolean;

-- 2) 다운로드 수 부풀리기 막기: 같은 사람(IP)이 같은 곡을 하루에 한 번만 세요.
create table if not exists public.mh_dl_seen (
  track_id text not null,
  who text not null,
  day date not null default current_date,
  primary key (track_id, who, day)
);
alter table public.mh_dl_seen enable row level security;
create or replace function public.mh_dl(p_id text) returns void
language plpgsql security definer set search_path = public as $f$
declare ip text; ins int;
begin
  if p_id is null or p_id !~ '^[a-z0-9-]{1,80}$' then return; end if;
  begin
    ip := split_part(coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for','?'), ',', 1);
  exception when others then ip := '?';
  end;
  insert into public.mh_dl_seen (track_id, who) values (p_id, md5(ip || p_id))
  on conflict do nothing;
  get diagnostics ins = row_count;
  if ins = 0 then return; end if;
  insert into public.mh_downloads (track_id, n) values (p_id, 1)
  on conflict (track_id) do update set n = public.mh_downloads.n + 1;
end $f$;
grant execute on function public.mh_dl(text) to anon, authenticated;
