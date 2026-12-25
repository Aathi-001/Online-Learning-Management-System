import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/AuthForm";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { getAccount } from "@/lib/auth/account";
import { homeFor } from "@/lib/auth/routes";

export const metadata: Metadata = { title: "Student registration" };

export default async function RegisterPage() {
  const account = await getAccount();
  if (account.status === "ready") redirect(homeFor(account.profile.role));

  return (
    <AuthLayout
      mode="register"
      title="Create Student Account"
      description="Join Evalyn to start enrolling in courses today."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
