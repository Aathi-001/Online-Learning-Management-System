import Link from "next/link";
import { ProfileMenu } from "@/components/layout/ProfileMenu";
import { buttonClass } from "@/components/ui/styles";
import { getAccount } from "@/lib/auth/account";
import { signOut } from "@/lib/auth/actions";

export async function AccountMenu() {
  const account = await getAccount();

  if (account.status === "signed-out") {
    return (
      <nav aria-label="Account" className="flex items-center gap-2">
        <Link
          href="/login"
          className="flex min-h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-sm sm:px-3.5 font-semibold whitespace-nowrap text-slate-700 hover:border-slate-400 hover:bg-slate-100"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="flex min-h-9 items-center rounded-lg border border-transparent bg-accent px-3 text-sm sm:px-3.5 font-semibold text-white hover:bg-accent-strong"
        >
          Register
        </Link>
      </nav>
    );
  }

  // The profile could not be read, so there is no name or role to show.
  if (account.status === "no-profile") {
    return (
      <form action={signOut}>
        <button type="submit" className={buttonClass.smallOutline}>
          Sign out
        </button>
      </form>
    );
  }

  const { email, profile } = account;
  return (
    <ProfileMenu
      name={profile.name.trim() || email.split("@")[0]}
      email={email}
      role={profile.role}
    />
  );
}
