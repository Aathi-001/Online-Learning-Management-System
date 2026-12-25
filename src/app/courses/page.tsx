import type { Metadata } from "next";
import { Welcome } from "@/components/Welcome";
import { requireRole } from "@/lib/auth/account";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const { profile } = await requireRole(["student", "admin"], "/courses");
  return (
    <Welcome title="Courses" name={profile.name}>
      You&apos;re signed in. Course browsing and enrollment are coming soon.
    </Welcome>
  );
}
