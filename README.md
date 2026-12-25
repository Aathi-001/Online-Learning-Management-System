# Online Learning Management System (LMS)

A modern web platform built with Next.js for online course management, student learning, progress tracking, and administration.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Language:** TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Accounts, Roles & Course Data:** [Supabase](https://supabase.com/) Auth and Postgres
- **Package Manager:** npm

## Getting Started

### Prerequisites

- Node.js (v22 or later)
- npm
- A Supabase project

### Installation

```bash
# Clone the repository
git clone https://github.com/Aathi-001/Online-Learning-Management-System.git

# Navigate to the project directory
cd Online-Learning-Management-System

# Install dependencies
npm install

# Create your settings file, then fill in the two Supabase values
cp .env.example .env.local

# Start the development server at http://localhost:3000
npm run dev
```

### Supabase setup

1. Run [`supabase/migrations/0001_profiles.sql`](supabase/migrations/0001_profiles.sql)
   in the Supabase SQL Editor. It creates the `profiles` table, its row level
   security policies, and a trigger that gives every new account a profile. It
   is safe to run again.
2. Roles live only in `public.profiles`. New accounts are students, except the
   admin address set in that file. To make someone else an admin, run:

   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

   Keep "Confirm email" turned on in Supabase, so that nobody can register an
   address that isn't theirs. On the sign-in page, the selected role card must
   match the account's role.

3. Run [`supabase/migrations/0002_courses.sql`](supabase/migrations/0002_courses.sql)
   the same way. It creates the `courses`, `lessons` and `enrollments` tables.
   Then run [`supabase/migrations/0003_tracks.sql`](supabase/migrations/0003_tracks.sql)
   for the learning tracks, and
   [`supabase/migrations/0004_quizzes_progress.sql`](supabase/migrations/0004_quizzes_progress.sql)
   for quizzes and student progress, and
   [`supabase/migrations/0005_track_only_courses.sql`](supabase/migrations/0005_track_only_courses.sql),
   which limits students to the courses of their registered track, and
   [`supabase/migrations/0007_create_lesson_with_quiz.sql`](supabase/migrations/0007_create_lesson_with_quiz.sql),
   which saves a new lesson together with its first quiz question, and
   [`supabase/migrations/0008_hide_quiz_answers.sql`](supabase/migrations/0008_hide_quiz_answers.sql),
   which keeps the right answers from students. There is no 0006.

4. Before deploying, set the Site URL under Authentication > URL Configuration
   to the deployed address, so that confirmation emails link to it.

5. For the branded confirmation email, paste
   [`supabase/templates/confirm-signup.html`](supabase/templates/confirm-signup.html)
   into Authentication > Email Templates > Confirm signup.

### Roles

- **Student:** lands on `/courses` and sees only the courses of their registered
  track. New accounts are students by default.
- **Admin:** lands on `/admin`, and can also open `/courses`.

### Other scripts

- `npm run build` creates a production build.
- `npm start` serves the production build.
- `npm run lint` runs ESLint.
