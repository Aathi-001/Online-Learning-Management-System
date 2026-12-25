-- Learning tracks for the Evalyn LMS.
--
-- Run 0001_profiles.sql and 0002_courses.sql first. Then paste this whole file
-- into the Supabase SQL Editor and run it. It is safe to run again: it adds what
-- is missing, and doesn't bring back tracks that an admin has deleted.

begin;

-- 1. Table ------------------------------------------------------------------

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid()
);

alter table public.tracks
  add column if not exists name text not null,
  add column if not exists created_at timestamptz not null default now();

-- Other tables may refer to the unique name, so it is only added once.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'tracks_name_key' and conrelid = 'public.tracks'::regclass
  ) then
    alter table public.tracks add constraint tracks_name_key unique (name);
  end if;
end;
$$;

alter table public.tracks drop constraint if exists tracks_name_check;
alter table public.tracks
  add constraint tracks_name_check
    check (name = btrim(name) and char_length(name) between 1 and 60);

-- Also refuses names that differ only in capital letters.
create unique index if not exists tracks_name_lower_idx
  on public.tracks (lower(name));

-- 2. First tracks -----------------------------------------------------------

-- Only when there are none yet. The times keep them in this order.
insert into public.tracks (name, created_at)
select name, now() + position * interval '1 millisecond'
from unnest(array[
  'Web Development & UI/UX',
  'Programming',
  'Developer Tools'
]) with ordinality as seed (name, position)
where not exists (select 1 from public.tracks);

-- Tracks that were typed into existing courses.
insert into public.tracks (name, created_at)
select min(btrim(track)), now() + interval '1 second'
from public.courses
group by lower(btrim(track))
on conflict do nothing;

-- Gives those courses the exact spelling of their track.
update public.courses
set track = tracks.name
from public.tracks
where lower(tracks.name) = lower(btrim(courses.track))
  and courses.track <> tracks.name;

-- 3. Link to courses --------------------------------------------------------

-- A track can't be deleted while a course uses it. Renaming a track also
-- renames it in its courses.
alter table public.courses drop constraint if exists courses_track_fkey;
alter table public.courses
  add constraint courses_track_fkey
    foreign key (track) references public.tracks (name)
    on update cascade on delete restrict;

create index if not exists courses_track_idx on public.courses (track);

-- 4. Access -----------------------------------------------------------------

alter table public.tracks enable row level security;

revoke all on table public.tracks from public, anon, authenticated;
grant select on table public.tracks to anon, authenticated;
grant insert, update, delete on table public.tracks to authenticated;
grant all on table public.tracks to service_role;

-- Signed-out visitors need the list on the registration page.
drop policy if exists "Anyone can read tracks" on public.tracks;
create policy "Anyone can read tracks"
  on public.tracks for select to anon, authenticated
  using (true);

drop policy if exists "Admins can add tracks" on public.tracks;
create policy "Admins can add tracks"
  on public.tracks for insert to authenticated
  with check ((select public.is_lms_admin()));

drop policy if exists "Admins can change tracks" on public.tracks;
create policy "Admins can change tracks"
  on public.tracks for update to authenticated
  using ((select public.is_lms_admin()))
  with check ((select public.is_lms_admin()));

drop policy if exists "Admins can delete tracks" on public.tracks;
create policy "Admins can delete tracks"
  on public.tracks for delete to authenticated
  using ((select public.is_lms_admin()));

-- Makes the table visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: every track, and how many courses use it.
select tracks.name, count(courses.id) as courses
from public.tracks
left join public.courses on courses.track = tracks.name
group by tracks.id
order by tracks.created_at, tracks.name;
