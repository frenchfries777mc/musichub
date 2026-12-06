-- Musichub: 원작자(author)와 악기(instruments) 칸 추가, 장르가 피아노였던 곡은 악기 피아노로 옮기기. 기존 값은 지우지 않아요.
alter table public.mh_tracks add column if not exists author text;
alter table public.mh_tracks add column if not exists instruments text[];
update public.mh_tracks
   set instruments = case when instruments @> array['피아노'] then instruments else coalesce(instruments, '{}') || array['피아노'] end,
       genre = null
 where genre = '피아노';
