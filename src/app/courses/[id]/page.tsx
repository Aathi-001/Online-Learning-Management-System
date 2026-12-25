import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseOverview } from "@/components/courses/CourseOverview";
import { LessonPlayer } from "@/components/courses/LessonPlayer";
import { BackLink } from "@/components/ui/BackLink";
import { requireRole } from "@/lib/auth/account";
import { getCourse, isEnrolled } from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Course" };

export default async function CoursePage({
  params,
  searchParams,
}: PageProps<"/courses/[id]">) {
  const [{ id }, { lesson }] = await Promise.all([params, searchParams]);
  const account = await requireRole(["student", "admin"], `/courses/${id}`);
  const course = await getCourse(id);
  if (!course) notFound();

  const isAdmin = account.profile.role === "admin";
  const canLearn = isAdmin || (await isEnrolled(account.id, id));

  return (
    <div data-wide>
      {isAdmin ? (
        <BackLink href={`/admin/courses/${id}`}>Back to lessons</BackLink>
      ) : (
        <BackLink href="/courses">Back to Courses</BackLink>
      )}
      {canLearn ? (
        <LessonPlayer
          course={course}
          lessonId={typeof lesson === "string" ? lesson : undefined}
        />
      ) : (
        <CourseOverview course={course} />
      )}
    </div>
  );
}
