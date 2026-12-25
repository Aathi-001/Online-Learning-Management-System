import type { Metadata } from "next";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { CourseManager } from "@/components/admin/CourseManager";
import { StatCards } from "@/components/admin/StatCards";
import { StudentMonitor } from "@/components/admin/StudentMonitor";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/account";
import { adminStats } from "@/lib/courses/progress";
import {
  getAdminCourses,
  getStudents,
  getTracks,
} from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const showStudents = (await searchParams).tab === "students";
  await requireRole(["admin"], showStudents ? "/admin?tab=students" : "/admin");

  const [students, courses, tracks] = await Promise.all([
    getStudents(),
    getAdminCourses(),
    getTracks(),
  ]);

  return (
    <div data-wide>
      <AutoRefresh />
      <PageHeader
        title="Admin Dashboard"
        description="Manage courses, lesson quizzes, and monitor student completion in real time."
      >
        <AdminTabs current={showStudents ? "students" : "courses"} />
      </PageHeader>
      <StatCards stats={adminStats(students, courses)} />
      {showStudents ? (
        <StudentMonitor
          students={students}
          tracks={tracks.map(({ name }) => name)}
        />
      ) : (
        <CourseManager courses={courses} tracks={tracks} />
      )}
    </div>
  );
}
