# Phase 4: Quizzes & Progress

**Status:** built. Run
[`0004_quizzes_progress.sql`](../supabase/migrations/0004_quizzes_progress.sql)
in Supabase before opening the app. If you run it again later, also run
[`0005_track_only_courses.sql`](../supabase/migrations/0005_track_only_courses.sql)
and
[`0008_hide_quiz_answers.sql`](../supabase/migrations/0008_hide_quiz_answers.sql)
again. Adding lessons also needs
[`0007_create_lesson_with_quiz.sql`](../supabase/migrations/0007_create_lesson_with_quiz.sql).
See [Before using it](#before-using-it).

Phase 4 added a quiz for each lesson, lessons that unlock one after another,
progress bars for students, and a Students tab for admins.

## Pages

| Path | What changed |
| --- | --- |
| `/admin` | Two tabs in the page: Courses and Students. The Students tab is `/admin?tab=students` |
| `/admin/courses/[id]` | Manage Quiz in the ⋮ menu of each lesson, and a quiz step in Add Lesson |
| `/courses` | Shows progress on enrolled courses |
| `/courses/[id]` | Lesson states, quizzes and Mark Lesson Complete |

## Database

`0004_quizzes_progress.sql` needs the first three migrations. It is safe to run
again and keeps existing data.

| Table | Columns |
| --- | --- |
| `quizzes` | `id`, `lesson_id`, `question`, `options` (four texts), `correct_option_index` (0 to 3), `explanation`, `order_index`, `created_at`. One row is one question |
| `lesson_progress` | `id`, `student_id`, `course_id`, `lesson_id`, `completed_at`. One row per student and lesson |
| `quiz_attempts` | `id`, `student_id`, `lesson_id`, `score`, `total`, `passed`, `attempted_at`. One row per submission |

It also adds `profiles.track`. Until now, the track chosen at registration was
only in the sign-up metadata. The migration copies it for existing accounts, and
a trigger fills it for new ones. The trigger that decides who is an admin did not
change. If an admin deletes a track, it is cleared from the profiles that have it.

### Who can do what

| | Admins | Students |
| --- | --- | --- |
| Quizzes | Read and change all | Read the questions and options of published courses, and of courses they are enrolled in |
| Lesson progress | Read all | Read their own |
| Quiz attempts | Read all | Read their own |

Two rules are stricter than the original request, so that a student can't skip
the work by calling the Supabase API directly:

- **Answers are hidden.** Students can't read `correct_option_index` or
  `explanation`, not even after submitting. `submit_quiz` returns only the score
  and which questions were right (since `0008`).
- **Students don't write results themselves.** `submit_quiz` and
  `complete_lesson` grade the answers and save the result in the database. They
  refuse a student who isn't enrolled, and a lesson that is still locked.

### Functions and view

| Name | Purpose |
| --- | --- |
| `submit_quiz` | Grades a quiz, saves the attempt and completes the lesson at 60% or more. `0008` replaced the version of `0004` |
| `complete_lesson` | Completes a lesson that has no quiz |
| `check_lesson_open` | Used by both. Checks the enrollment and the earlier lessons, and since Phase 5 the track |
| `get_quiz_questions` | Questions with answers, for admins only |
| `get_student_progress` | The rows of the Students tab, for admins only |
| `enrollment_progress` | View with the lessons, completed lessons and quiz score of each enrollment |
| `set_profile_track` | Trigger that fills `profiles.track` |
| `create_lesson_with_quiz` | Saves a new lesson and its first question together, or neither. In `0007`, which changes no data and is safe to run again |

The pass mark is in two places that must match: `submit_quiz`, and `PASS_MARK` in
`src/lib/courses/progress.ts`.

## Admin panel

- **Add Lesson** has two steps: the lesson details, then its first quiz question.
  Nothing is saved until the question is valid. Back returns to the details and
  keeps what was typed. After saving, Manage Quiz opens to add more questions.
- **Manage Quiz** adds, edits and deletes multiple choice questions. Each one
  needs a question, four different options, the correct option and an
  explanation, which only admins see. Each lesson shows how many questions it has.
- Questions are collapsible cards. Only question 1 is open at first.
- The last question of a quiz can't be deleted, so that a lesson doesn't lose its
  quiz. Edit it, or add another one first.
- Lessons from before this rule can still be without a quiz. Editing a question
  without an explanation asks for one.
- **Students** shows one row for each student, and a page for each of them. See
  [Phase 5](phase-5.md#admin-dashboard-for-many-students).
- Both tabs load again every 30 seconds, and when the admin comes back to the
  browser tab.
- The cards at the top always count everyone, whatever the filter.

## Student panel

- The catalog shows only the registered track. Students without a track see no
  courses (since [Phase 5](phase-5.md)).
- A lesson opens when every earlier lesson is completed. Continue Learning opens
  the first lesson that isn't completed.
- All questions are submitted together, with the button at the bottom right. The student then sees the score, Passed or
  Failed, and Correct or Wrong for each question. The right answers and the
  explanations are never shown. With a wrong answer, a message asks the student to
  review the lesson and try again.
- A student can try again as often as needed, also after passing.
- Older lessons without questions have a Mark Lesson Complete button.
- Admins can preview every lesson and quiz, but can't submit anything.

## How progress is counted

- **Progress** is completed lessons divided by all lessons of the course.
- **Quiz score** uses the best attempt at each quiz, and averages those per
  course. A student's average quiz score is the average of their courses.
- **Status** is Completed at 100%, In Progress from 25%, and otherwise Just
  Started. Without a completed lesson or quiz attempt it is Not Started.
- **Adding a lesson** lowers the percentage of students in that course, and a
  completed course becomes In Progress again. Lessons they completed stay
  completed and open.
- **Deleting a lesson** also deletes its quiz, progress and attempts.
- **Adding a quiz** to a lesson doesn't undo its completion.
- Courses without lessons don't count toward the average progress.

## Main files

| File | Purpose |
| --- | --- |
| `src/lib/courses/progress.ts` | Pass mark, percentages and status |
| `src/lib/courses/queries.ts` | Reads quizzes, lesson states and progress |
| `src/lib/courses/actions.ts` | Saves questions, submits quizzes and completes lessons |
| `src/components/admin/AdminTabs.tsx` | The Courses and Students tabs |
| `src/components/admin/StudentMonitor.tsx` | Student table |
| `src/components/admin/LessonManager.tsx` | Lesson list and the two steps of Add Lesson |
| `src/components/admin/QuizManager.tsx` | The Manage Quiz dialog |
| `src/components/admin/QuestionFields.tsx` | The question form, used by both |
| `src/components/courses/LessonPlayer.tsx` | Lesson list with states, and the lesson |
| `src/components/courses/QuizCard.tsx` | The quiz and its feedback |
| `src/components/courses/CompleteLesson.tsx` | Mark Lesson Complete |
| `src/components/ui/ProgressBar.tsx`, `StatGrid.tsx` | Progress bar and statistics cards |

## What was tested

- The SQL ran twice in a row on a local Postgres 16, with accounts that existed
  before it. The access rules, grading, locks, refused requests and signed-out
  access were checked there.
- The student and admin steps on this page were tested in Chromium with that
  database and PostgREST, the API server that Supabase uses. Sign-in used a small
  local stand-in for Supabase Auth.
- No page scrolls sideways at 1440, 1024, 768, 390 and 320px. The student table
  and the track filters scroll inside their own area.
- `create_lesson_with_quiz` was refused for a student and a signed-out visitor. A
  refused question left no lesson behind.
- `npm run lint` and `npm run build` pass. No packages were added.

Not tested: the live Supabase project, registering through the form (only its
database trigger), and playing real YouTube videos.

## Before using it

- [ ] Run `0004_quizzes_progress.sql` in the Supabase SQL Editor. The last result
      should list three tables with `row_level_security` = `true`.
- [ ] Run `0007_create_lesson_with_quiz.sql`, after `0005`. The result
      should show `signed_in` = `true` and `signed_out` = `false`. Until then, Add
      Lesson shows an error that names this file.
- [ ] Run `0008_hide_quiz_answers.sql`. The result should show `answers_hidden` =
      `true`. Until then the page already hides the answers, but a student could
      still get them by calling the Supabase API directly.
- [ ] As an admin, open Manage Lessons and add a lesson with a question.
- [ ] As a student, enroll, pass the quiz and check that the next lesson opens.
- [ ] As an admin, check that the student appears in the Students tab.

## Open points

- Students can try a quiz without limit, so they can still find the answers by
  trying every option.
- Students can still read the video and PDF links of locked lessons through the
  Supabase API. The app doesn't show them.
