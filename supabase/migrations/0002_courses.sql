-- Courses, lessons and enrollments for the Evalyn LMS.
--
-- Run 0001_profiles.sql first. Then paste this whole file into the Supabase SQL
-- Editor and run it. It is safe to run again: it adds what is missing and keeps
-- existing data.

begin;

-- 1. Tables -----------------------------------------------------------------

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid()
);

alter table public.courses
  add column if not exists title text not null,
  add column if not exists description text not null default '',
  add column if not exists track text not null,
  add column if not exists thumbnail_url text,
  add column if not exists status text not null default 'draft',
  add column if not exists created_by uuid default auth.uid(),
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid()
);

alter table public.lessons
  add column if not exists course_id uuid not null,
  add column if not exists title text not null,
  add column if not exists description text not null default '',
  add column if not exists order_index integer not null default 0,
  add column if not exists video_url text,
  add column if not exists pdf_url text,
  -- A length such as '12:30' or '1:05:00'.
  add column if not exists duration text,
  add column if not exists created_at timestamptz not null default now();

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid()
);

alter table public.enrollments
  add column if not exists student_id uuid not null,
  add column if not exists course_id uuid not null,
  add column if not exists enrolled_at timestamptz not null default now();

-- 2. Rules for the data -----------------------------------------------------

-- Links must be https, which also keeps out "javascript:" links.
alter table public.courses
  drop constraint if exists courses_title_check,
  drop constraint if exists courses_track_check,
  drop constraint if exists courses_status_check,
  drop constraint if exists courses_thumbnail_url_check,
  drop constraint if exists courses_created_by_fkey;
alter table public.courses
  add constraint courses_title_check
    check (char_length(btrim(title)) between 1 and 150),
  add constraint courses_track_check
    check (char_length(btrim(track)) between 1 and 60),
  add constraint courses_status_check
    check (status in ('draft', 'published')),
  add constraint courses_thumbnail_url_check
    check (thumbnail_url ~* '^https://'),
  add constraint courses_created_by_fkey
    foreign key (created_by) references public.profiles (id) on delete set null;

alter table public.lessons
  drop constraint if exists lessons_title_check,
  drop constraint if exists lessons_order_index_check,
  drop constraint if exists lessons_video_url_check,
  drop constraint if exists lessons_pdf_url_check,
  drop constraint if exists lessons_duration_check,
  drop constraint if exists lessons_course_id_fkey;
alter table public.lessons
  add constraint lessons_title_check
    check (char_length(btrim(title)) between 1 and 150),
  add constraint lessons_order_index_check check (order_index >= 0),
  add constraint lessons_video_url_check check (video_url ~* '^https://'),
  add constraint lessons_pdf_url_check check (pdf_url ~* '^https://'),
  add constraint lessons_duration_check
    check (duration ~ '^([0-9]{1,2}:[0-5][0-9]|[0-9]{1,3}):[0-5][0-9]$'),
  add constraint lessons_course_id_fkey
    foreign key (course_id) references public.courses (id) on delete cascade;

alter table public.enrollments
  drop constraint if exists enrollments_student_id_fkey,
  drop constraint if exists enrollments_course_id_fkey,
  drop constraint if exists enrollments_student_id_course_id_key;
alter table public.enrollments
  add constraint enrollments_student_id_fkey
    foreign key (student_id) references public.profiles (id) on delete cascade,
  add constraint enrollments_course_id_fkey
    foreign key (course_id) references public.courses (id) on delete cascade,
  add constraint enrollments_student_id_course_id_key
    unique (student_id, course_id);

create index if not exists lessons_course_id_order_index_idx
  on public.lessons (course_id, order_index);
create index if not exists enrollments_course_id_idx
  on public.enrollments (course_id);

create or replace function public.set_course_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_course_updated_at()
  from public, anon, authenticated;

drop trigger if exists set_updated_at on public.courses;
create trigger set_updated_at
  before update on public.courses
  for each row execute function public.set_course_updated_at();

-- 3. Access -----------------------------------------------------------------

alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;

revoke all on table public.courses, public.lessons, public.enrollments
  from public, anon, authenticated;
grant select, insert, update, delete
  on table public.courses, public.lessons to authenticated;
grant select on table public.enrollments to authenticated;
-- Only these two columns, so that nobody can backdate an enrollment.
grant insert (student_id, course_id)
  on table public.enrollments to authenticated;
grant all on table public.courses, public.lessons, public.enrollments
  to service_role;

-- Courses

drop policy if exists "Admins can manage courses" on public.courses;
create policy "Admins can manage courses"
  on public.courses for all to authenticated
  using ((select public.is_lms_admin()))
  with check ((select public.is_lms_admin()));

-- Unpublishing hides a course from new students. Students who are already
-- enrolled keep it, so that nobody loses a course halfway through.
drop policy if exists "Students can read published or enrolled courses"
  on public.courses;
create policy "Students can read published or enrolled courses"
  on public.courses for select to authenticated
  using (
    status = 'published'
    or id in (
      select course_id
      from public.enrollments
      where student_id = (select auth.uid())
    )
  );

-- Lessons

drop policy if exists "Admins can manage lessons" on public.lessons;
create policy "Admins can manage lessons"
  on public.lessons for all to authenticated
  using ((select public.is_lms_admin()))
  with check ((select public.is_lms_admin()));

-- The course policies above also apply inside this query, so a student can read
-- the lessons of exactly the courses that they can read.
drop policy if exists "Students can read lessons of their visible courses"
  on public.lessons;
create policy "Students can read lessons of their visible courses"
  on public.lessons for select to authenticated
  using (course_id in (select id from public.courses));

-- Enrollments

-- Runs as its owner. A plain query on courses in the enrollment policy would
-- check the course policies, which read enrollments again: an endless loop that
-- Postgres refuses.
create or replace function public.is_course_published(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.courses
    where id = p_course_id and status = 'published'
  );
$$;

revoke all on function public.is_course_published(uuid) from public, anon;
grant execute on function public.is_course_published(uuid) to authenticated;

drop policy if exists "Admins can read every enrollment" on public.enrollments;
create policy "Admins can read every enrollment"
  on public.enrollments for select to authenticated
  using ((select public.is_lms_admin()));

drop policy if exists "Students can read their own enrollments"
  on public.enrollments;
create policy "Students can read their own enrollments"
  on public.enrollments for select to authenticated
  using (student_id = (select auth.uid()));

drop policy if exists "Students can enroll themselves in published courses"
  on public.enrollments;
create policy "Students can enroll themselves in published courses"
  on public.enrollments for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and not (select public.is_lms_admin())
    and public.is_course_published(course_id)
  );

-- 4. Reordering lessons -----------------------------------------------------

-- Saves a new lesson order in one step. It runs with the caller's own rights, so
-- the policies above still decide who may do this. The list must name every
-- lesson of the course, so an outdated page can't overwrite a newer list.
create or replace function public.reorder_lessons(
  p_course_id uuid,
  p_lesson_ids uuid[]
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  updated_count integer;
begin
  update public.lessons as lesson
  set order_index = item.position
  from unnest(p_lesson_ids) with ordinality as item (id, position)
  where lesson.id = item.id and lesson.course_id = p_course_id;
  get diagnostics updated_count = row_count;

  if updated_count <> cardinality(p_lesson_ids)
    or updated_count <> (
      select count(*) from public.lessons where course_id = p_course_id
    )
  then
    raise exception 'The lesson list has changed.' using errcode = 'P0001';
  end if;
end;
$$;

revoke all on function public.reorder_lessons(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_lessons(uuid, uuid[]) to authenticated;

-- Makes the tables visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: three tables, each with row level security turned on.
select relname as table_name, relrowsecurity as row_level_security
from pg_class
where oid in (
  'public.courses'::regclass,
  'public.lessons'::regclass,
  'public.enrollments'::regclass
)
order by relname;
