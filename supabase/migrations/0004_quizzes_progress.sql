-- Quizzes, lesson progress and quiz attempts for the Evalyn LMS.
--
-- Run 0001_profiles.sql, 0002_courses.sql and 0003_tracks.sql first. Then paste
-- this whole file into the Supabase SQL Editor and run it. It is safe to run
-- again: it adds what is missing and keeps existing data.

begin;

-- 1. The registered track of each student -----------------------------------

-- The track chosen at registration was only in the sign-up metadata until now.
alter table public.profiles add column if not exists track text;

-- Finds the track in the tracks table, so that an unknown name becomes null
-- instead of breaking the registration.
create or replace function public.set_profile_track()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.track := (
    select tracks.name
    from auth.users
    join public.tracks
      on lower(tracks.name)
        = lower(btrim(users.raw_user_meta_data ->> 'learning_track'))
    where users.id = new.id
  );
  return new;
end;
$$;

revoke all on function public.set_profile_track()
  from public, anon, authenticated;

-- A trigger of its own, so that the function in 0001_profiles.sql that decides
-- who is an admin stays as it is.
drop trigger if exists set_track on public.profiles;
create trigger set_track
  before insert on public.profiles
  for each row execute function public.set_profile_track();

-- Accounts that already exist.
update public.profiles
set track = tracks.name
from auth.users
join public.tracks
  on lower(tracks.name)
    = lower(btrim(users.raw_user_meta_data ->> 'learning_track'))
where users.id = profiles.id and profiles.track is null;

-- Renaming a track also renames it here. Deleting it clears it here.
alter table public.profiles drop constraint if exists profiles_track_fkey;
alter table public.profiles
  add constraint profiles_track_fkey
    foreign key (track) references public.tracks (name)
    on update cascade on delete set null;

create index if not exists profiles_track_idx on public.profiles (track);

-- 2. Tables -----------------------------------------------------------------

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid()
);

-- One row is one question. A lesson's quiz is all the rows with its lesson_id.
alter table public.quizzes
  add column if not exists lesson_id uuid not null,
  add column if not exists question text not null,
  add column if not exists options jsonb not null,
  -- Counts from 0.
  add column if not exists correct_option_index integer not null,
  add column if not exists explanation text not null default '',
  add column if not exists order_index integer not null default 0,
  add column if not exists created_at timestamptz not null default now();

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid()
);

alter table public.lesson_progress
  add column if not exists student_id uuid not null,
  add column if not exists course_id uuid not null,
  add column if not exists lesson_id uuid not null,
  add column if not exists completed_at timestamptz not null default now();

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid()
);

alter table public.quiz_attempts
  add column if not exists student_id uuid not null,
  add column if not exists lesson_id uuid not null,
  add column if not exists score integer not null,
  add column if not exists total integer not null,
  add column if not exists passed boolean not null,
  add column if not exists attempted_at timestamptz not null default now();

-- 3. Rules for the data -----------------------------------------------------

alter table public.quizzes
  drop constraint if exists quizzes_question_check,
  drop constraint if exists quizzes_options_check,
  drop constraint if exists quizzes_correct_option_index_check,
  drop constraint if exists quizzes_order_index_check,
  drop constraint if exists quizzes_lesson_id_fkey;
alter table public.quizzes
  add constraint quizzes_question_check
    check (char_length(btrim(question)) between 1 and 1000),
  -- Exactly four texts, none of them empty.
  add constraint quizzes_options_check
    check (
      case
        when jsonb_typeof(options) = 'array' then
          jsonb_array_length(options) = 4
          and not jsonb_path_exists(
            options, '$[*] ? (@.type() != "string" || @ == "")'
          )
        else false
      end
    ),
  add constraint quizzes_correct_option_index_check
    check (correct_option_index between 0 and 3),
  add constraint quizzes_order_index_check check (order_index >= 0),
  add constraint quizzes_lesson_id_fkey
    foreign key (lesson_id) references public.lessons (id) on delete cascade;

alter table public.lesson_progress
  drop constraint if exists lesson_progress_student_id_fkey,
  drop constraint if exists lesson_progress_course_id_fkey,
  drop constraint if exists lesson_progress_lesson_id_fkey,
  drop constraint if exists lesson_progress_student_id_lesson_id_key;
alter table public.lesson_progress
  add constraint lesson_progress_student_id_fkey
    foreign key (student_id) references auth.users (id) on delete cascade,
  add constraint lesson_progress_course_id_fkey
    foreign key (course_id) references public.courses (id) on delete cascade,
  add constraint lesson_progress_lesson_id_fkey
    foreign key (lesson_id) references public.lessons (id) on delete cascade,
  add constraint lesson_progress_student_id_lesson_id_key
    unique (student_id, lesson_id);

alter table public.quiz_attempts
  drop constraint if exists quiz_attempts_score_check,
  drop constraint if exists quiz_attempts_student_id_fkey,
  drop constraint if exists quiz_attempts_lesson_id_fkey;
alter table public.quiz_attempts
  add constraint quiz_attempts_score_check
    check (total > 0 and score between 0 and total),
  add constraint quiz_attempts_student_id_fkey
    foreign key (student_id) references auth.users (id) on delete cascade,
  add constraint quiz_attempts_lesson_id_fkey
    foreign key (lesson_id) references public.lessons (id) on delete cascade;

create index if not exists quizzes_lesson_id_order_index_idx
  on public.quizzes (lesson_id, order_index);
create index if not exists lesson_progress_course_id_idx
  on public.lesson_progress (course_id);
create index if not exists lesson_progress_lesson_id_idx
  on public.lesson_progress (lesson_id);
create index if not exists quiz_attempts_student_id_lesson_id_idx
  on public.quiz_attempts (student_id, lesson_id);
create index if not exists quiz_attempts_lesson_id_idx
  on public.quiz_attempts (lesson_id);

-- 4. Access -----------------------------------------------------------------

alter table public.quizzes enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;

revoke all
  on table public.quizzes, public.lesson_progress, public.quiz_attempts
  from public, anon, authenticated;

-- Without correct_option_index and explanation. Otherwise a student could look
-- up the answers through the API before taking the quiz. Admins read them with
-- get_quiz_questions, and students get them from submit_quiz.
grant select (id, lesson_id, question, options, order_index, created_at)
  on table public.quizzes to authenticated;
grant insert, update, delete on table public.quizzes to authenticated;

-- Read only. The functions below save the results, so a student can't mark a
-- lesson complete, or report a score, without doing the work.
grant select on table public.lesson_progress, public.quiz_attempts
  to authenticated;

grant all
  on table public.quizzes, public.lesson_progress, public.quiz_attempts
  to service_role;

drop policy if exists "Admins can manage quizzes" on public.quizzes;
create policy "Admins can manage quizzes"
  on public.quizzes for all to authenticated
  using ((select public.is_lms_admin()))
  with check ((select public.is_lms_admin()));

-- The lesson policies also apply inside this query, so a student can read the
-- questions of published courses and of courses that they are enrolled in.
drop policy if exists "Students can read quizzes of their visible lessons"
  on public.quizzes;
create policy "Students can read quizzes of their visible lessons"
  on public.quizzes for select to authenticated
  using (lesson_id in (select id from public.lessons));

drop policy if exists "Admins can read all lesson progress"
  on public.lesson_progress;
create policy "Admins can read all lesson progress"
  on public.lesson_progress for select to authenticated
  using ((select public.is_lms_admin()));

drop policy if exists "Students can read their own lesson progress"
  on public.lesson_progress;
create policy "Students can read their own lesson progress"
  on public.lesson_progress for select to authenticated
  using (student_id = (select auth.uid()));

drop policy if exists "Admins can read all quiz attempts"
  on public.quiz_attempts;
create policy "Admins can read all quiz attempts"
  on public.quiz_attempts for select to authenticated
  using ((select public.is_lms_admin()));

drop policy if exists "Students can read their own quiz attempts"
  on public.quiz_attempts;
create policy "Students can read their own quiz attempts"
  on public.quiz_attempts for select to authenticated
  using (student_id = (select auth.uid()));

-- 5. Taking lessons ---------------------------------------------------------

-- These functions run as their owner, so each one checks the caller itself. The
-- app shows the text of their P0001 errors to the student.

-- Stops unless the caller is enrolled and has completed every earlier lesson.
-- A completed lesson stays open, also when a new lesson is added before it.
-- Returns the course of the lesson.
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

-- For lessons without a quiz.
create or replace function public.complete_lesson(p_lesson_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  course uuid := public.check_lesson_open(p_lesson_id);
begin
  if exists (select 1 from public.quizzes where lesson_id = p_lesson_id) then
    raise exception 'Pass the quiz to complete this lesson. Reload the page.'
      using errcode = 'P0001';
  end if;

  insert into public.lesson_progress (student_id, course_id, lesson_id)
  values (auth.uid(), course, p_lesson_id)
  on conflict (student_id, lesson_id) do nothing;
end;
$$;

revoke all on function public.complete_lesson(uuid) from public, anon;
grant execute on function public.complete_lesson(uuid) to authenticated;

-- Grades a quiz, saves the attempt, and completes the lesson at 60% or more.
-- p_answers maps each question id to the chosen option, such as {"<id>": 2}.
-- Returns the score, and the right answer and explanation of each question.
create or replace function public.submit_quiz(
  p_lesson_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  course uuid := public.check_lesson_open(p_lesson_id);
  right_count integer;
  question_count integer;
  answered_count integer;
  has_passed boolean;
  feedback jsonb;
begin
  select
    count(*) filter (
      where p_answers -> id::text = to_jsonb(correct_option_index)
    ),
    count(*),
    count(*) filter (
      where p_answers -> id::text in ('0', '1', '2', '3')
    ),
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'correctIndex', correct_option_index,
        'explanation', explanation
      )
      order by order_index, created_at
    )
  into right_count, question_count, answered_count, feedback
  from public.quizzes
  where lesson_id = p_lesson_id;

  -- An admin may have changed the quiz while the student was answering.
  if question_count = 0
    or answered_count <> question_count
    or question_count <> (select count(*) from jsonb_object_keys(p_answers))
  then
    raise exception 'This quiz has changed. Reload the page and try again.'
      using errcode = 'P0001';
  end if;

  has_passed := right_count * 100 >= question_count * 60;

  insert into public.quiz_attempts (student_id, lesson_id, score, total, passed)
  values (
    auth.uid(), p_lesson_id, right_count, question_count, has_passed
  );

  if has_passed then
    insert into public.lesson_progress (student_id, course_id, lesson_id)
    values (auth.uid(), course, p_lesson_id)
    on conflict (student_id, lesson_id) do nothing;
  end if;

  return jsonb_build_object(
    'score', right_count,
    'total', question_count,
    'passed', has_passed,
    'answers', feedback
  );
end;
$$;

revoke all on function public.submit_quiz(uuid, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- 6. Reading quizzes and progress -------------------------------------------

-- Every question of a course with its answer. Returns nothing to students.
create or replace function public.get_quiz_questions(p_course_id uuid)
returns setof public.quizzes
language sql
stable
security definer
set search_path = ''
as $$
  select quizzes.*
  from public.quizzes
  join public.lessons on lessons.id = quizzes.lesson_id
  where lessons.course_id = p_course_id and (select public.is_lms_admin())
  order by quizzes.order_index, quizzes.created_at;
$$;

revoke all on function public.get_quiz_questions(uuid) from public, anon;
grant execute on function public.get_quiz_questions(uuid) to authenticated;

-- One row for each enrollment. It uses the policies of the person who asks, so
-- students see their own rows and admins see all of them. quiz_score is the
-- average of the best attempt at each quiz, in percent.
create or replace view public.enrollment_progress
with (security_invoker = true) as
select
  enrollments.student_id,
  enrollments.course_id,
  enrollments.enrolled_at,
  count(lessons.id)::integer as lesson_count,
  count(lesson_progress.id)::integer as completed_count,
  round(avg(attempts.best_score))::integer as quiz_score
from public.enrollments
left join public.lessons on lessons.course_id = enrollments.course_id
left join public.lesson_progress
  on lesson_progress.lesson_id = lessons.id
  and lesson_progress.student_id = enrollments.student_id
left join (
  select student_id, lesson_id, max(100.0 * score / total) as best_score
  from public.quiz_attempts
  group by student_id, lesson_id
) as attempts
  on attempts.lesson_id = lessons.id
  and attempts.student_id = enrollments.student_id
group by
  enrollments.student_id, enrollments.course_id, enrollments.enrolled_at;

revoke all on table public.enrollment_progress
  from public, anon, authenticated;
grant select on table public.enrollment_progress to authenticated, service_role;

-- Everything the admin's Students tab shows. It is one JSON value because the
-- API returns at most 1,000 rows of a table, which would make totals wrong.
create or replace function public.get_student_progress()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'studentId', profiles.id,
        'name', profiles.full_name,
        'email', profiles.email,
        'track', profiles.track,
        'courseId', courses.id,
        'courseTitle', courses.title,
        'lessonCount', progress.lesson_count,
        'completedCount', progress.completed_count,
        'quizScore', progress.quiz_score
      )
      order by lower(profiles.full_name), profiles.id, progress.enrolled_at
    ),
    '[]'::jsonb
  )
  from public.enrollment_progress as progress
  join public.profiles on profiles.id = progress.student_id
  join public.courses on courses.id = progress.course_id
  where profiles.role = 'student' and (select public.is_lms_admin());
$$;

revoke all on function public.get_student_progress() from public, anon;
grant execute on function public.get_student_progress() to authenticated;

-- Makes the tables visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: three tables, each with row level security turned on.
select relname as table_name, relrowsecurity as row_level_security
from pg_class
where oid in (
  'public.quizzes'::regclass,
  'public.lesson_progress'::regclass,
  'public.quiz_attempts'::regclass
)
order by relname;
