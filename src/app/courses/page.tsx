import type { Metadata } from "next";
import { Catalog } from "@/components/courses/Catalog";
import { requireRole } from "@/lib/auth/account";
import { getCatalog, getTracks } from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const { id, profile } = await requireRole(["student", "admin"], "/courses");
  const [courses, tracks] = await Promise.all([getCatalog(id), getTracks()]);

  return (
    <div data-wide>
      <Catalog
        courses={courses}
        tracks={tracks.map(({ name }) => name)}
        isAdmin={profile.role === "admin"}
      />
    </div>
  );
}
