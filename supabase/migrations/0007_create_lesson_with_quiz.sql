-- Saves a new lesson together with its first quiz question.
--
-- Run 0001 to 0005 first. Then paste this whole file into the Supabase SQL
-- Editor and run it. It is safe to run again, and changes no data.

begin;

-- Both rows are saved in one step: if the question is refused, the lesson isn't
-- saved either. It runs with the caller's own rights, so the policies on lessons
-- and quizzes still allow only admins.
create or replace function public.create_lesson_with_quiz(
  p_course_id uuid,
  p_lesson jsonb,
  p_question jsonb
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  new_lesson_id uuid;
begin
  insert into public.lessons (
    course_id, title, description, video_url, pdf_url, duration, order_index
  )
  values (
    p_course_id,
    p_lesson ->> 'title',
    p_lesson ->> 'description',
    p_lesson ->> 'video_url',
    p_lesson ->> 'pdf_url',
    p_lesson ->> 'duration',
    (
      select coalesce(max(order_index), 0) + 1
      from public.lessons
      where course_id = p_course_id
    )
  )
  returning id into new_lesson_id;

  insert into public.quizzes (
    lesson_id, question, options, correct_option_index, explanation, order_index
  )
  values (
    new_lesson_id,
    p_question ->> 'question',
    p_question -> 'options',
    (p_question ->> 'correct_option_index')::integer,
    p_question ->> 'explanation',
    1
  );

  return new_lesson_id;
end;
$$;

revoke all on function public.create_lesson_with_quiz(uuid, jsonb, jsonb)
  from public, anon;
grant execute on function public.create_lesson_with_quiz(uuid, jsonb, jsonb)
  to authenticated;

-- Makes the function visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: signed_in should be true, and signed_out false.
select
  has_function_privilege(
    'authenticated',
    'public.create_lesson_with_quiz(uuid, jsonb, jsonb)',
    'execute'
  ) as signed_in,
  has_function_privilege(
    'anon',
    'public.create_lesson_with_quiz(uuid, jsonb, jsonb)',
    'execute'
  ) as signed_out;
