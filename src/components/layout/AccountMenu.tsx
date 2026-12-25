import Link from "next/link";
import { getAccount } from "@/lib/auth/account";
import { signOut } from "@/lib/auth/actions";
import type { UserRole } from "@/types/lms";

const ROLE_BADGES: Record<UserRole, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-accent-soft text-accent-strong" },
  student: {
    label: "Student",
    className: "bg-teal-brand-soft text-teal-brand-strong",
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
    <div className="flex min-w-0 items-center gap-3">
      {account.status === "ready" && (
        <span className="hidden truncate font-medium text-slate-900 sm:block">
          {account.profile.name || account.email}
        </span>
      )}
      {badge && (
        <span
          className={`rounded-full px-2.5 py-1 text-sm font-medium ${badge.className}`}
        >
          {badge.label}
        </span>
      )}
      <form action={signOut}>
        <button
          type="submit"
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 font-medium whitespace-nowrap text-slate-700 hover:bg-slate-100"
        >
          Sign out
        </button>
      </form>
    </div>
  );
}
