-- Stops telling students the right answers and explanations after a quiz.
--
-- Run 0001 to 0005 and 0007 first (there is no 0006). Then paste this whole file
-- into the Supabase SQL Editor and run it. It is safe to run again, and changes
-- no data. If 0004 is ever run again, run this file again after it.

begin;

-- The same function as in 0004_quizzes_progress.sql, except for what it returns:
-- the score, and for each question only whether the answer was right.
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
        'correct', p_answers -> id::text = to_jsonb(correct_option_index)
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

-- Admins can no longer change a student's track. This removes the function that
-- an earlier version of the app used for it, if it is there.
drop function if exists public.set_student_track(uuid, text);

-- Makes the change visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: answers_hidden should be true.
select prosrc not like '%explanation%' as answers_hidden
from pg_proc
where oid = 'public.submit_quiz(uuid, jsonb)'::regprocedure;
