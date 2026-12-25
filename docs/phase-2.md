# Phase 2: Login & Roles

**Status:** built. See [Before going live](#before-going-live) for the remaining
setup.

Phase 2 added the Evalyn design, accounts through Supabase Auth, and separate
access for students and admins. For setup steps, see the
[README](../README.md#supabase-setup).

## Pages

| Path | Who can open it | What it does |
| --- | --- | --- |
| `/` | Everyone | Sends visitors to `/login`, and signed-in users to their own start page |
| `/login` | Signed-out visitors | Sign-in form with Student and Admin role cards |
| `/register` | Signed-out visitors | Student registration |
| `/auth/callback` | Everyone | Where the link in the confirmation email lands |
| `/courses` | Students and admins | Start page for students. See [phase-3.md](phase-3.md) |
| `/admin` | Admins | Start page for admins. See [phase-3.md](phase-3.md) |

## How it behaves

**Registration**

- Asks for a full name, email, password (at least 8 characters) and learning
  track. Required fields have a red asterisk.
- An email that already has a confirmed account gets the message "This email is
  already registered. Please sign in instead."
- The student must open the link in the confirmation email before signing in.
- The learning tracks come from the `tracks` table since Phase 3.
- The learning track is saved in the Supabase user metadata. Since Phase 4 it is
  also in `profiles.track`.

**Sign-in**

- The selected role card must match the account's role. If it doesn't, the user
  is signed out again and told which tab to use.
- The emails on the cards are only examples. The selected card stays active
  whatever the user types.
- A user who was sent to sign in from a protected page returns to that page.

**Session**

- The session is kept in cookies that browser scripts can't read. It lasts after
  a reload or browser restart, and is refreshed automatically.
- The header shows the user's name, email, role and first initial. Clicking them
  asks whether to sign out (since [Phase 5](phase-5.md)).

## Roles and security

- The role comes only from the `public.profiles` table. A role in the user
  metadata is ignored, because users can edit their own metadata.
- A database trigger gives every new account a profile. New accounts are
  students, except the one admin address set in the SQL file.
- Row level security lets users read their own profile and admins read every
  profile. Nobody can change a profile through the public API, so a student can't
  become an admin that way.
- `src/proxy.ts` sends signed-out visitors to `/login`. Each protected page also
  checks the role itself with `requireRole`. New protected pages must do both:
  call `requireRole`, and have a path under one listed in
  `src/lib/auth/routes.ts`.

`public.profiles` has these columns: `id`, `email`, `full_name`, `role` and
`created_at`. Phase 4 added `track`.

## Main files

| File | Purpose |
| --- | --- |
| `src/lib/auth/actions.ts` | Sign in, register and sign out |
| `src/lib/auth/account.ts` | Current user, profile and `requireRole` |
| `src/lib/auth/routes.ts` | Start page for each role, and protected paths |
| `src/lib/auth/form-options.ts` | Field limits |
| `src/lib/supabase/` | Supabase client and settings |
| `src/proxy.ts` | Session refresh and the signed-out redirect |
| `src/components/auth/` | Login and register layout and forms |
| `src/components/layout/AccountMenu.tsx` | Header buttons. The signed-in part is in `ProfileMenu.tsx` |
| `supabase/migrations/0001_profiles.sql` | Table, policies and trigger. Safe to run again |
| `supabase/templates/confirm-signup.html` | Branded confirmation email |

## Design

- Light mode, white cards, blue `#198AD2` and teal `#0E8F78`, Inter font.
- The header is centered, with a maximum width of 1440px. The footer text is
  centered.
- On small screens the form comes first and the introduction card moves below it.

## What was tested

The following passed in a browser against a local copy of Supabase Auth and
Postgres: registration, email confirmation, both duplicate-email cases, role
card mismatches, redirects, route guards, session refresh, sign-out and the
database access rules. The pages were also checked at a width of 320px.
`npm run lint` and `npm run build` pass.

On the live Supabase project, only the connection, a refused sign-in and the
refusal of signed-out reads of `profiles` were checked.

## Before going live

- [ ] Keep "Confirm email" turned on in Supabase. Without it, anyone could
      register the admin address first and become admin.
- [ ] Connect an email (SMTP) service in Supabase. The built-in sender is only
      for testing.
- [ ] Paste the branded confirmation email into Supabase.
- [ ] Set the Site URL in Supabase to the deployed address.
- [ ] Register, confirm and sign in once as a student and once as an admin on the
      live project.

## Open points

- There is no password reset yet.
