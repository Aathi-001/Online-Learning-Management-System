import type { Metadata } from "next";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { CourseManager } from "@/components/admin/CourseManager";
import { StatCards } from "@/components/admin/StatCards";
import { StudentMonitor } from "@/components/admin/StudentMonitor";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireRole } from "@/lib/auth/account";
import {
  getAdminCourses,
  getAdminStats,
  getStudentProgress,
  getTracks,
} from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const showStudents = (await searchParams).tab === "students";
  await requireRole(["admin"], showStudents ? "/admin?tab=students" : "/admin");

  return (
    <div data-wide>
      <AutoRefresh />
      <PageHeader
        title="Admin Dashboard"
        description="Manage courses, lesson quizzes, and monitor student completion in real time."
      >
        <AdminTabs current={showStudents ? "students" : "courses"} />
      </PageHeader>
      {showStudents ? <StudentsTab /> : <CoursesTab />}
    </div>
  );
}

async function CoursesTab() {
  const [stats, courses, tracks] = await Promise.all([
    getAdminStats(),
    getAdminCourses(),
    getTracks(),
  ]);
  return (
    <>
      <StatCards stats={stats} />
      <CourseManager courses={courses} tracks={tracks} />
    </>
  );
}

async function StudentsTab() {
  const [rows, tracks] = await Promise.all([getStudentProgress(), getTracks()]);
  return (
    <StudentMonitor rows={rows} tracks={tracks.map(({ name }) => name)} />
  );
}
