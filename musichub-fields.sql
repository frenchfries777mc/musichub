-- Musichub: 원작자(author) 칸 추가, 장르가 피아노였던 곡은 분위기 태그 '피아노'로 옮기기. 기존 값은 지우지 않아요(악기 칸을 이미 만들었다면 그 값도 분위기로 옮겨요).
alter table public.mh_tracks add column if not exists author text;
update public.mh_tracks
   set moods = case when moods @> array['피아노'] then moods else coalesce(moods, '{}') || array['피아노'] end,
       genre = null
 where genre = '피아노';
do $f$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'mh_tracks' and column_name = 'instruments') then
    execute $q$update public.mh_tracks
       set moods = (select array(select distinct x from unnest(coalesce(moods, '{}') || instruments) x))
     where instruments is not null and cardinality(instruments) > 0$q$;
  end if;
end $f$;
