-- Profiles, roles and row level security for the Evalyn LMS.
--
-- Paste the whole file into the Supabase SQL Editor and run it. It is safe to
-- run again: it adds what is missing and keeps existing roles and names.

begin;

-- 1. Table ------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade
);

alter table public.profiles
  add column if not exists email text,
  add column if not exists full_name text not null default '',
  add column if not exists role text not null default 'student',
  add column if not exists created_at timestamptz not null default now();

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'student'));

-- 2. Access -----------------------------------------------------------------

alter table public.profiles enable row level security;

-- Signed-in users can read, but nobody can write through the public API. This
-- is what stops a student from making themselves an admin.
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

-- Runs as its owner so that the admin policy below does not trigger itself.
create or replace function public.is_lms_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_lms_admin() from public, anon;
grant execute on function public.is_lms_admin() to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Admins can read every profile" on public.profiles;
create policy "Admins can read every profile"
  on public.profiles for select to authenticated
  using ((select public.is_lms_admin()));

-- 3. A profile for every new account ----------------------------------------

-- Everyone is a student except the one admin address. The role is never read
-- from the sign-up metadata, because users control that.
--
-- Keep "Confirm email" turned on in Supabase. Without it, anyone could register
-- the admin address before its owner does.
create or replace function public.handle_new_lms_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100),
    case
      when lower(new.email) = 'aathilakshmi.vsoftforyou@gmail.com' then 'admin'
      else 'student'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_lms_user()
  from public, anon, authenticated;

-- The first line removes the trigger from an earlier version of this file.
drop trigger if exists on_auth_user_created_lms on auth.users;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_lms_user();

-- 4. Accounts that already exist --------------------------------------------

insert into public.profiles (id, email, full_name)
select
  id,
  email,
  left(trim(coalesce(raw_user_meta_data ->> 'full_name', '')), 100)
from auth.users
on conflict (id) do update
  set email = excluded.email
  where profiles.email is distinct from excluded.email;

update public.profiles
set role = 'admin'
where lower(email) = 'aathilakshmi.vsoftforyou@gmail.com';

-- Makes the table visible to the app straight away.
notify pgrst, 'reload schema';

commit;

-- Shows the result: every account should be listed with its role.
select email, full_name, role, created_at
from public.profiles
order by role, created_at;
