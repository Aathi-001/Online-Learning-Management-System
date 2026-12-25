import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonManager } from "@/components/admin/LessonManager";
import { BackLink } from "@/components/ui/BackLink";
import { requireRole } from "@/lib/auth/account";
import { getCourse } from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Manage lessons" };

export default async function ManageLessonsPage({
  params,
}: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  await requireRole(["admin"], `/admin/courses/${id}`);
  const course = await getCourse(id);
  if (!course) notFound();

  return (
    <div data-wide>
      <BackLink href="/admin">Back to Course Management</BackLink>
      <LessonManager course={course} />
    </div>
  );
}
