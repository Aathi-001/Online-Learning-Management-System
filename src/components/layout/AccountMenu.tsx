import Link from "next/link";
import { StudentNav } from "@/components/layout/StudentNav";
import { getAccount } from "@/lib/auth/account";
import { signOut } from "@/lib/auth/actions";
import type { UserRole } from "@/types/lms";

const ROLE_BADGES: Record<UserRole, { label: string; className: string }> = {
  admin: {
    label: "Admin",
    className:
      "border-teal-brand/20 bg-teal-brand-soft text-teal-brand-strong",
  },
  student: {
    label: "Student",
    className: "border-accent/20 bg-accent-soft text-accent-strong",
  },
};

export async function AccountMenu() {
  const account = await getAccount();

  if (account.status === "signed-out") {
    return (
      <nav aria-label="Account" className="flex items-center gap-2">
        <Link
          href="/login"
          className="flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold whitespace-nowrap text-slate-700 hover:border-slate-400 hover:bg-slate-100"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="flex min-h-9 items-center rounded-lg border border-transparent bg-accent px-3.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          Register
        </Link>
      </nav>
    );
  }

  const badge =
    account.status === "ready" ? ROLE_BADGES[account.profile.role] : null;

  return (
    <>
      {account.status === "ready" && account.profile.role === "student" && (
        <StudentNav />
      )}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {account.status === "ready" && (
          <span className="hidden max-w-72 truncate font-medium text-slate-900 sm:block">
            {(account.profile.role === "student" && account.profile.name) ||
              account.email}
          </span>
        )}
        {badge && (
          <span
            className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-sm font-medium whitespace-nowrap sm:px-2.5 ${badge.className}`}
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-current"
            />
            <span>
              {badge.label}
              <span className="hidden sm:inline"> View</span>
            </span>
          </span>
        )}
        <form action={signOut}>
          <button
            type="submit"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-2.5 font-medium whitespace-nowrap text-slate-700 hover:bg-slate-100 sm:px-3"
          >
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}
