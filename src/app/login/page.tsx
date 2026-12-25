import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/AuthForm";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { getAccount } from "@/lib/auth/account";
import { homeFor, safeNextPath } from "@/lib/auth/routes";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const [account, { next, notice }] = await Promise.all([
    getAccount(),
    searchParams,
  ]);
  if (account.status === "ready") redirect(homeFor(account.profile.role));

  let message: string | null = null;
  if (account.status === "no-profile") {
    message =
      "We couldn't load your account. Try again, or contact your administrator.";
  } else if (notice === "confirmation") {
    message =
      "If you've confirmed your email address, sign in below. If the link has expired, register again to get a new one.";
  }

  return (
    <AuthLayout
      mode="sign-in"
      title="Welcome back"
      description="Sign in to continue to your Evalyn dashboard."
    >
      {message && (
        <p className="mb-5 rounded-xl bg-accent-soft p-3 text-sm text-slate-900">
          {message}
        </p>
      )}
      <SignInForm next={safeNextPath(next) ?? undefined} />
    </AuthLayout>
  );
}
