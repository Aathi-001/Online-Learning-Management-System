# Phase 5: UI Polish, Track-Only Courses & Admin at Scale

**Status:** built. Run
[`0005_track_only_courses.sql`](../supabase/migrations/0005_track_only_courses.sql)
in Supabase. See [Before using it](#before-using-it).

Phase 5 made the pages more compact, replaced the header menu, and limited
students to the courses of their registered track. It then reworked the admin
dashboard for 100 students and more, added a page for each student, replaced every
native dropdown, and added toast messages.

## Track-only courses

- `/courses` shows a student only the courses of the track in `profiles.track`.
  The track filter and All Tracks are gone for students. Admins keep them.
- A direct link to a course of another track shows "Page not found".
- The database applies the same rule, so the Supabase API can't be used to get
  around it.

| Case | What happens |
| --- | --- |
| Already enrolled in a course of another track | The course is hidden. The enrollment and progress are kept, and come back if the course or student moves to a matching track |
| Student without a track, or whose track was deleted | Sees no courses, and a message to contact the administrator |
| Admin moves a course to another track | Students of the old track no longer see it, also when enrolled |

The admin's Students tab still lists every enrollment, including hidden ones.

A student's track is set at registration, and can't be changed in the app.

### Database

`0005_track_only_courses.sql` needs the first four migrations. It is safe to run
again and deletes no data. If `0004_quizzes_progress.sql` is ever run again, run
this file again after it.

| Name | Purpose |
| --- | --- |
| "Students only get courses of their track" | Policy on `courses`. Lessons and quizzes follow it |
| "Students only enroll in courses of their track" | Policy on `enrollments` |
| `is_course_in_my_track` | Used by the enrollment policy and `check_lesson_open` |
| `check_lesson_open` | Now also refuses lessons of another track |

Both policies are restrictive: they apply on top of the earlier ones.

There is no `0006`. It let admins change a student's track, which was removed
again. `0008_hide_quiz_answers.sql` deletes its function from a database that has
it. The `profiles` table can't be written through the API.

## Admin dashboard for many students

Both tabs show the same four cards: Total Students, Avg.
Progress, Avg. Quiz Score and Courses Published. They count everyone, whatever
the filters. The averages count each student once.

- **Students tab:** one row for each registered student, also those without a
  course. Click the name, the row, or View Details in the ⋮ menu to open the
  student page.
- **Overall progress** is all completed lessons divided by all lessons of the
  student's courses. Courses hidden from the student count too.
- **Filters:** search on name or email, track, and status. The status is that of
  the overall progress. Students who haven't started, or haven't enrolled, are
  under Just Started.
- **Courses tab:** has an Enrolled column and a track filter. Enrolled counts
  students of another track too.
- **Pages:** both tables show 10 rows at a time. Rows per page changes that to 20
  or 50. That choice, a new search or a filter goes back to the first page.
- **Actions:** the actions of a row are in one ⋮ menu, also in the lesson list. A
  click elsewhere or Escape closes it, and the arrow keys move through it.
- **Small screens:** below 1280px, each table row becomes a card, so nothing
  scrolls sideways.
- **Large numbers:** Supabase returns at most 1,000 rows per request. Students
  and courses are loaded in several requests when needed, and the progress is
  added up in the database, so the totals stay right.

### Student page

`/admin/students/[id]` is for admins only. It shows the student's profile, track
and totals, and the progress, quiz score and status of each course. The dashboard
cards and tabs are not repeated here.

- **Best quiz score** is the average of the best attempt at each quiz in the
  course.
- The registered track is a read-only badge. Courses of another track, which the
  student no longer sees, are marked in the table.
- An unknown address, or that of an admin, shows "Page not found".

## Dropdowns

`src/components/ui/Select.tsx` replaces every native `<select>`: the admin
filters, the course and quiz forms, and the registration form.

- Arrow keys, Home, End and typing move through the options. Enter or Space
  chooses. Escape or a click elsewhere closes the menu, and leaves a dialog
  around it open.
- The menu opens upwards when there is no room below.
- It sends its value with a form through a hidden field, so the forms and their
  checks work as before. Required dropdowns are checked on the server.

## Toast messages

Every create, update and delete shows a short message in the bottom right corner,
or at the top on phones. This covers courses (also publish and unpublish),
lessons and their order, quiz questions, tracks, enrolling and completing a
lesson.

- A failed action shows a red message. The reason also stays in the page or
  dialog, together with what was typed. A lost connection is reported too.
- Success messages close after 5 seconds and errors after 8, but not while the
  pointer or keyboard focus is on them. At most three are shown, and a success
  removes earlier errors.
- They appear above open dialogs, and can be closed there.
- A quiz result has no toast, because the result itself appears on the page.

To add one, wrap the action in `runAction` from `src/components/ui/toast.ts`.

## Design changes

- **Course images:** a course without an image, or with one that fails to load,
  gets a soft blue `#EBF6FC` cover with its track, title and a book icon. The
  admin table shows the initials of the title. Images are requested without a
  referrer, because some sites refuse images shown on another site.
- **Logo and tab icon:** the BrightPath logo is `public/logo.png` and the icon is
  `public/favicon.png`. Both were trimmed from the supplied PNG files, whose wide
  empty margins would make them tiny. The logo is smaller on phones.
- **Header:** it stays at the top while scrolling. On the right are the name and
  email (aligned right), role and a round button with the first initial. Only the round
  button can be clicked. It asks whether to sign out. The role is hidden on phones. An account without a name
  shows the part of the email before the @.
- **Student header:** the Courses link was removed. The logo leads to `/courses`.
- **Course titles** are shown with a capital letter at the start of each word. This
  is CSS only: the saved title, and the title field in the Edit dialog, stay as
  typed.
- **Back:** every link back to a list is the same white button, with an arrow and
  the word Back. Screen readers also hear where it leads.
- **Page titles** are `text-xl`, and `text-2xl` from 640px.
- **Spacing:** the gap below the header is 16px, and 20px from 640px. The login
  and register pages keep theirs.
- **Pointer:** everything clickable has `cursor: pointer`, and disabled controls
  have `not-allowed`. Buttons that are saving used to show a wait cursor.
- **Focus:** text fields and dropdowns turn their own border blue `#198AD2`, with
  no outline. Buttons, links, radio buttons and checkboxes keep the outline for
  keyboard users.

## Main files

| File | Purpose |
| --- | --- |
| `src/components/courses/CourseThumbnail.tsx` | Course images and their fallback |
| `src/components/layout/ProfileMenu.tsx` | Name, email, role, initial and the sign-out dialog |
| `src/components/courses/Catalog.tsx` | Course catalog |
| `src/components/Logo.tsx` | The logo in the header |
| `src/app/globals.css` | Pointer and focus rules |
| `src/app/admin/students/[id]/page.tsx` | Student page |
| `src/app/admin/page.tsx` | Title, tabs and cards of the dashboard |
| `src/components/admin/StudentMonitor.tsx` | Students tab |
| `src/components/admin/StudentProfile.tsx`, `StudentCourses.tsx` | The two parts of the student page |
| `src/components/admin/AdminTable.tsx`, `TableToolbar.tsx` | Table styles, search and filters of both tabs |
| `src/components/ui/Select.tsx` | Dropdown |
| `src/components/ui/ActionMenu.tsx` | The ⋮ menu |
| `src/components/ui/useFloatingMenu.ts` | Places the dropdown and the ⋮ menu on the screen |
| `src/components/ui/BackButton.tsx` | The Back button |
| `src/components/ui/toast.ts`, `Toaster.tsx` | Toast messages |
| `src/components/ui/Pagination.tsx` | Rows per page and page buttons |
| `src/lib/courses/progress.ts` | Percentages, status and the cards |

Removed: `src/components/layout/StudentNav.tsx` and
`src/components/ui/BackLink.tsx`.

## What was tested

- The new SQL ran twice in a row on a local Postgres 16, after the first four
  files. Reading, enrolling, completing lessons and submitting quizzes were
  checked for a student, a student without a track, and an admin.
- The pages were tested in Chromium with that database and PostgREST. Sign-in
  used a small local stand-in for Supabase Auth.
- No tested page scrolls sideways at 1440, 1024, 768, 390 and 320px.
- The admin pages were tested with 124 students, 599 enrollments and 2,652
  completed lessons, and with a limit of 50 rows per request. Search, filters,
  pages, rows per page, the ⋮ menus, all forms with a dropdown, and access for
  students and signed-out visitors were checked.
- Every toast was checked, also with a lost connection, inside dialogs and at
  320px.
- `npm run lint` and `npm run build` pass. No packages were added.

Not tested: the live Supabase project, and Safari and Firefox.

## Before using it

- [ ] Run `0005_track_only_courses.sql` in the Supabase SQL Editor. The last
      result counts the students of each track. Give students in the "(no
      track)" row a track, or they see no courses.
- [ ] As a student, check that only the courses of your track appear.

## Open points

- Going back from a student page clears the search, filters and page number.
- The logo says BrightPath, but the text of the app and the confirmation email
  still says Evalyn.
- `public/evalyn-logo.svg` and `public/favicon.svg` are no longer used.
- The registration form preselects the first track, so a student can register
  with it by accident. Only a change in the Supabase Table Editor can fix that.
