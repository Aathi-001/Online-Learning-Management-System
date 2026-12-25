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
  const isAdmin = profile.role === "admin";
  const [courses, tracks, myTrack] = await Promise.all([
    getCatalog(id),
    isAdmin ? getTracks() : [],
    isAdmin ? null : getRegisteredTrack(id),
  ]);

  return (
    <div data-wide>
      <Catalog
        // The database applies the same rule (0005_track_only_courses.sql).
        courses={
          isAdmin ? courses : courses.filter(({ track }) => track === myTrack)
        }
        isAdmin={isAdmin}
        myTrack={myTrack}
        tracks={tracks.map(({ name }) => name)}
      />
    </div>
  );
}
