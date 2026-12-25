import type { Metadata } from "next";
import { Catalog } from "@/components/courses/Catalog";
import { requireRole } from "@/lib/auth/account";
import {
  getCatalog,
  getRegisteredTrack,
  getTracks,
} from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const { id, profile } = await requireRole(["student", "admin"], "/courses");
  const [courses, tracks, myTrack] = await Promise.all([
    getCatalog(id),
    getTracks(),
    getRegisteredTrack(id),
  ]);

  return (
    <div data-wide>
      <Catalog
        courses={courses}
        tracks={tracks.map(({ name }) => name)}
        myTrack={profile.role === "student" ? myTrack : null}
        isAdmin={profile.role === "admin"}
      />
    </div>
  );
}
