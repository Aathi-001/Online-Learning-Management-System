# Phase 3: Courses, Lessons & Enrollments

**Status:** built. Run
[`0002_courses.sql`](../supabase/migrations/0002_courses.sql) and then
[`0003_tracks.sql`](../supabase/migrations/0003_tracks.sql) in Supabase before
opening the app. See [Before using it](#before-using-it).

Phase 3 moved courses from LocalStorage to Supabase. Admins manage courses and
lessons, and students browse, enroll and watch lessons.

## Pages

| Path | Who can open it | What it does |
| --- | --- | --- |
| `/admin` | Admins | Statistics and the course table. Phase 4 added a Students tab |
| `/admin/courses/[id]` | Admins | Lesson manager for one course |
| `/courses` | Students and admins | Course catalog. Since [Phase 5](phase-5.md), students see only their registered track |
| `/courses/[id]` | Students and admins | Lesson player, or the enroll page for students who aren't enrolled |

## Database

Migrations: `0002_courses.sql` and `0003_tracks.sql` in `supabase/migrations`.
Both are safe to run again and keep existing data.

| Table | Columns |
| --- | --- |
| `courses` | `id`, `title`, `description`, `track`, `thumbnail_url`, `status` (`draft` or `published`), `created_by`, `created_at`, `updated_at` |
| `lessons` | `id`, `course_id`, `title`, `description`, `order_index`, `video_url`, `pdf_url`, `duration`, `created_at` |
| `tracks` | `id`, `name` (unique, ignoring capital letters), `created_at` |
| `enrollments` | `id`, `student_id`, `course_id`, `enrolled_at`. One row per student and course |

- `duration` is text, such as `12:30` or `1:05:00`.
- `courses.track` holds the name of a track in `tracks`. Renaming a track there
  also renames it in its courses.
- Links must start with `https://`.
- Deleting a course also deletes its lessons and enrollments.
- `updated_at` changes when the course itself is edited, not its lessons.

### Who can do what

| | Admins | Students |
| --- | --- | --- |
| Courses | Read and change all | Read published courses, and any course they are enrolled in |
| Lessons | Read and change all | Read the lessons of those same courses |
| Tracks | Read and change all | Read all |
| Enrollments | Read all | Read their own, and enroll themselves in published courses |

- Since [Phase 5](phase-5.md), all student access is also limited to courses of
  their registered track.
- **Unpublishing** hides a course from new students. Students who are already
  enrolled keep it and its lessons.
- Admins can preview courses but not enroll, so they don't affect the
  enrollment count.
- Nobody can remove an enrollment through the app yet.
- Signed-out visitors can read only `tracks`, for the registration page.
- Students can read the lesson links of a published course through the Supabase
  API before they enroll. The app only shows them after enrolling.

### Functions

| Function | Purpose |
| --- | --- |
| `reorder_lessons` | Saves a new lesson order in one step. It refuses an outdated list |
| `is_course_published` | Used by the enrollment policy |
| `set_course_updated_at` | Trigger that updates `updated_at` |

## Admin panel

- The statistics come from Supabase. [Phase 5](phase-5.md#admin-dashboard-for-many-students)
  changed the cards.
- They load again after every change, every 30 seconds, and when the admin comes
  back to the tab.
- The course table has a search (title and track), and track and status filters.
  The ⋮ menu of each row has Manage Lessons, Edit, Publish or Unpublish, and
  Delete, which asks for confirmation.
- Every course has a track from the `tracks` table.
- The lesson manager adds, edits, deletes and reorders lessons. Everything except
  adding is in the ⋮ menu of the lesson. A new lesson needs a quiz question
  (since [Phase 4](phase-4.md#admin-panel)).

### Learning tracks

Tracks used to be a fixed list in the code. They now come from `public.tracks`,
which starts with the same three: Web Development & UI/UX, Programming and
Developer Tools. Tracks already typed into courses are added too.

- **Manage Tracks**, next to Create New Course, adds and deletes tracks. Changes
  are saved at once.
- The registration form, the course form and the catalog filters all load this
  table. An open page shows a change after its next load.
- A track that a course uses can't be deleted. The dialog shows how many courses
  use it, and the database refuses it too. Move those courses first.
- Deleting a track clears it from the profiles of students who registered with it
  (since Phase 4). They then see no courses (since Phase 5). Their choice stays in their Supabase user metadata.
- If a track is deleted while someone is registering with it, they are asked to
  choose another one.
- With no tracks at all, registration works without the track field.

## Student panel

- The catalog shows the published courses of the student's track, plus unpublished ones that the student is
  enrolled in. The button is Enroll Now or Continue Learning.
- Continue Learning opens the first lesson that isn't completed (since
  [Phase 4](phase-4.md)).
- The catalog has one column on phones, two from 640px and four from 1024px.
- The player shows the lesson list, the title and description, and only the
  materials the lesson has: the video, a PDF Notes card, or both. A lesson with
  neither shows just its text and quiz. The PDF opens in a new tab, where it can
  be downloaded.
- Supported videos: YouTube links of any form, and links to `.mp4`, `.m4v`,
  `.webm`, `.ogv` or `.mov` files. Other links get an Open video button.

## Design and responsive layout

- The header has only the logo and the profile menu (since
  [Phase 5](phase-5.md)). The logo leads to the admin panel or the catalog. The
  tabs from the prototype were removed.
- Phase 3 pages use the same 1440px width as the header. The login and register
  pages keep their width.
- Below 1024px, the player shows the video first and the lesson list last.
- On small screens, the track filters scroll sideways inside their own area. The
  page itself never does.
- There are empty states for no courses, no search results and no lessons, and
  pages for "not found" and loading errors.

## Main files

| File | Purpose |
| --- | --- |
| `src/lib/courses/queries.ts` | Reads tracks, courses, lessons, enrollments and statistics |
| `src/lib/courses/actions.ts` | Saves changes. Each action checks the role |
| `src/lib/courses/validation.ts` | Checks what admins type |
| `src/lib/courses/video.ts` | Turns a video link into a player |
| `src/components/admin/` | Statistics, course table, track manager and lesson manager |
| `src/components/courses/` | Catalog, lesson player and enroll page |
| `src/components/ui/` | Dialogs, form fields, buttons and empty states |

Removed, because the app no longer uses sample data: `src/lib/seedData.ts`,
`src/lib/storage.ts`, `src/components/StorageInitializer.tsx` and
`src/components/Welcome.tsx`. The sample quizzes are still in the Git history.

## Fixes made while building

- The first enrollment policy read `courses` directly. The course policy reads
  `enrollments`, so every enrollment failed. The policy now uses
  `is_course_published`.
- Opening the delete confirmation from the Edit dialog closed it again at once.

## What was tested

- The SQL ran twice in a row on a local Postgres (PGlite), after
  `0001_profiles.sql`. 32 checks of the access rules and limits passed, and 16
  more for tracks.
- The pages were tested in Chrome against that database, through a small local
  stand-in for the Supabase API: every admin and student action, the role guards,
  and widths of 1440, 1024, 768, 390 and 320px.
- `npm run lint` and `npm run build` pass. No packages were added.

Not tested: the live Supabase project, and playing real YouTube videos.

## Before using it

- [ ] Run `0002_courses.sql` in the Supabase SQL Editor. The last result should
      list three tables with `row_level_security` = `true`.
- [ ] Run `0003_tracks.sql` the same way. The last result should list the tracks.
- [ ] As an admin, create a course with a YouTube lesson and publish it.
- [ ] As a student, enroll in it and play the video.
