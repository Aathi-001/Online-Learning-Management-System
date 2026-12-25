-- Students only get the courses of their registered track.
--
-- Run 0001 to 0004 first. Then paste this whole file into the Supabase SQL
-- Editor and run it. It is safe to run again, and deletes no data. If you ever
-- run 0004_quizzes_progress.sql again, run this file again after it.

begin;

-- 1. The rule ---------------------------------------------------------------

-- Is this course in the registered track of the person who asks? A student
-- without a track gets no courses.
--
-- Runs as its owner. A plain query on courses in the enrollment policy would
-- check the course policies, which read enrollments again: an endless loop that
-- Postgres refuses.
create or replace function public.is_course_in_my_track(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.courses
    join public.profiles on profiles.track = courses.track
    where courses.id = p_course_id and profiles.id = (select auth.uid())
  );
$$;

revoke all on function public.is_course_in_my_track(uuid) from public, anon;
grant execute on function public.is_course_in_my_track(uuid) to authenticated;

-- 2. Reading courses --------------------------------------------------------

-- A restrictive policy applies on top of the existing ones: a course must still
-- be published, or the student must be enrolled in it. The policies for lessons
-- and quizzes read courses, so they follow this rule too.
drop policy if exists "Students only get courses of their track"
  on public.courses;
create policy "Students only get courses of their track"
  on public.courses as restrictive for select to authenticated
  using (
    (select public.is_lms_admin())
    or track = (
      select profiles.track
      from public.profiles
      where profiles.id = (select auth.uid())
    )
  );

-- 3. Enrolling --------------------------------------------------------------

drop policy if exists "Students only enroll in courses of their track"
  on public.enrollments;
create policy "Students only enroll in courses of their track"
  on public.enrollments as restrictive for insert to authenticated
  with check (public.is_course_in_my_track(course_id));

-- 4. Taking lessons ---------------------------------------------------------

-- The same function as in 0004_quizzes_progress.sql, plus the check on the
-- track. submit_quiz and complete_lesson call it. They run as their owner, so
-- the policies above don't apply to them.
create or replace function public.check_lesson_open(p_lesson_id uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  student uuid := auth.uid();
  lesson public.lessons;
begin
  select * into lesson from public.lessons where id = p_lesson_id;

  if lesson.id is null
    or public.is_lms_admin()
    or not exists (
      select 1 from public.enrollments
      where student_id = student and course_id = lesson.course_id
    )
  then
    raise exception 'You are not enrolled in this course.'
      using errcode = 'P0001';
  end if;

  if not public.is_course_in_my_track(lesson.course_id) then
    raise exception 'This course is not in your learning track.'
      using errcode = 'P0001';
  end if;

  if not exists (
      select 1 from public.lesson_progress
      where student_id = student and lesson_id = lesson.id
    )
    and exists (
      select 1 from public.lessons as earlier
      where earlier.course_id = lesson.course_id
        and (earlier.order_index, earlier.created_at)
          < (lesson.order_index, lesson.created_at)
        and not exists (
          select 1 from public.lesson_progress
          where student_id = student and lesson_id = earlier.id
        )
    )
  then
    raise exception 'Complete the earlier lessons first.'
      using errcode = 'P0001';
  end if;

  return lesson.course_id;
end;
$$;

revoke all on function public.check_lesson_open(uuid)
  from public, anon, authenticated;

-- Applies the changes to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: how many students each track has. Students in the row
-- without a track see no courses until they get one.
select coalesce(track, '(no track)') as track, count(*) as students
from public.profiles
where role = 'student'
group by track
order by track nulls first;
