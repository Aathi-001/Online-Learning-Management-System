import type { Metadata } from "next";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { CourseManager } from "@/components/admin/CourseManager";
import { StatCards } from "@/components/admin/StatCards";
import { requireRole } from "@/lib/auth/account";
import {
  getAdminCourses,
  getAdminStats,
  getTracks,
} from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Course management" };

export default async function AdminPage() {
  await requireRole(["admin"], "/admin");
  const [stats, courses, tracks] = await Promise.all([
    getAdminStats(),
    getAdminCourses(),
    getTracks(),
  ]);

  return (
    <div data-wide>
      <AutoRefresh />
      <CourseManager courses={courses} tracks={tracks}>
        <StatCards stats={stats} />
      </CourseManager>
    </div>
  );
}
