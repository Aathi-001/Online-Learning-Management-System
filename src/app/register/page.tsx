import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/AuthForm";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { getAccount } from "@/lib/auth/account";
import { homeFor } from "@/lib/auth/routes";
import { getTracks } from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Student registration" };

export default async function RegisterPage() {
  const account = await getAccount();
  if (account.status === "ready") redirect(homeFor(account.profile.role));
  const tracks = await getTracks();

  return (
    <AuthLayout
      mode="register"
      title="Create Student Account"
      description="Join Evalyn to start enrolling in courses today."
    >
      <RegisterForm tracks={tracks.map(({ name }) => name)} />
    </AuthLayout>
  );
}
