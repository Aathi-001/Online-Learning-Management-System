# Phase 1: Project Setup

**Status:** complete (commit `62c4dca`)

Phase 1 created the base that every later phase builds on: the app shell, the
data types, the sample data and the LocalStorage helpers. It has no sign-in
screens, dashboards or quiz player.

## What was built

| Part | File | Purpose |
| --- | --- | --- |
| Layout shell | `src/app/layout.tsx`, `src/components/layout/` | Header, page area and footer, in light mode only |
| Theme | `src/app/globals.css` | Accent colors and font |
| Types | `src/types/lms.ts` | `User`, `Course`, `Lesson`, `Quiz`, `Enrollment`, `Progress` |
| Sample data | `src/lib/seedData.ts` | Courses, people, enrollments and progress |
| Storage helpers | `src/lib/storage.ts` | Reads and writes the data in LocalStorage |
| First-visit setup | `src/components/StorageInitializer.tsx` | Saves the sample data on the first visit |

The stack is Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.

## Sample data

| Course | Category | Level | Lessons |
| --- | --- | --- | --- |
| HTML & CSS Foundations | Web Development | Beginner | 4 |
| JavaScript Essentials | Web Development | Beginner | 3 |
| Python for Beginners | Programming | Beginner | 4 |
| Git & GitHub Workflow | Developer Tools | Intermediate | 3 |

- Every lesson has a video link and a quiz of 2 or 3 multiple-choice questions.
  The pass mark is 60%.
- There is 1 sample admin and there are 3 sample students, all fictional. One
  student, Sam Rivera, has no enrollments, so that empty pages can be tested.

## Storage helpers

Each collection (`users`, `courses`, `enrollments`, `progress`) is saved under a
key that starts with `lms:v1:`.

| Function | What it does |
| --- | --- |
| `getCollection(name)` | Reads a collection, or the sample data if nothing valid is saved |
| `saveCollection(name, items)` | Replaces a collection |
| `upsertItem(name, item)` | Adds an item, or replaces the one with the same id |
| `removeItem(name, id)` | Removes an item, but not the records that refer to it |
| `initializeStorage()` | Fills in missing or damaged collections |
| `resetStorage()` | Restores all the sample data |

The helpers are safe to import on the server, where reads return an empty list
and writes return `false`. Call them from effects or event handlers, not while
rendering, so that the server and browser show the same page.

## Changed in Phase 2

- The royal blue `#1D4ED8` accent became Evalyn blue `#198AD2` and teal
  `#0E8F78`.
- The text logo and `src/app/icon.svg` were replaced by the Evalyn logo and
  `public/favicon.svg`.
- Accounts moved to Supabase. Course data is still in LocalStorage.

## Changed in Phase 3

- Courses moved to Supabase. The sample data, the storage helpers and the
  first-visit setup described above were removed. See [phase-3.md](phase-3.md).

## Open points

None. The earlier points were about the sample data.
