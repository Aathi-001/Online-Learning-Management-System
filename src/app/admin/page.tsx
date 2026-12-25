import type { Metadata } from "next";
import { Welcome } from "@/components/Welcome";
import { requireRole } from "@/lib/auth/account";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const { profile } = await requireRole(["admin"], "/admin");
  return (
    <Welcome title="Admin" name={profile.name}>
      You&apos;re signed in as an administrator. Course management and student
      progress are coming soon.
    </Welcome>
  );
}
