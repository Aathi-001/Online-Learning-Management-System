import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { StudentCourses } from "@/components/admin/StudentCourses";
import { StudentProfile } from "@/components/admin/StudentProfile";
import { BackButton } from "@/components/ui/BackButton";
import { requireRole } from "@/lib/auth/account";
import { getStudent, getTracks } from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Student details" };

export default async function StudentPage({
  params,
}: PageProps<"/admin/students/[id]">) {
  const { id } = await params;
  await requireRole(["admin"], `/admin/students/${id}`);
  const [student, tracks] = await Promise.all([getStudent(id), getTracks()]);
  if (!student) notFound();

  return (
    <div data-wide>
      <AutoRefresh />
      <BackButton href="/admin?tab=students" label="Back to Students" />
      <StudentProfile
        student={student}
        tracks={tracks.map(({ name }) => name)}
      />
      <StudentCourses courses={student.courses} studentTrack={student.track} />
    </div>
  );
}
