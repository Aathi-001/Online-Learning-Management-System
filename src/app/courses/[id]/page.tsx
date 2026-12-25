import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CourseOverview } from "@/components/courses/CourseOverview";
import { LessonPlayer } from "@/components/courses/LessonPlayer";
import { BackLink } from "@/components/ui/BackLink";
import { requireRole } from "@/lib/auth/account";
import {
  getCourse,
  getLessonStatuses,
  getQuiz,
  isEnrolled,
} from "@/lib/courses/queries";

export const metadata: Metadata = { title: "Course" };

export default async function CoursePage({
  params,
  searchParams,
}: PageProps<"/courses/[id]">) {
  const [{ id }, { lesson: lessonId }] = await Promise.all([
    params,
    searchParams,
  ]);
  const account = await requireRole(["student", "admin"], `/courses/${id}`);
  const course = await getCourse(id);
  if (!course) notFound();

  const isAdmin = account.profile.role === "admin";
  if (!isAdmin && !(await isEnrolled(account.id, id))) {
    return (
      <div data-wide>
        <BackLink href="/courses">Back to Courses</BackLink>
        <CourseOverview course={course} />
      </div>
    );
  }

  const { lessons } = course;
  const statuses = await getLessonStatuses(account.id, lessons, {
    unlockAll: isAdmin,
  });
  let index = lessons.findIndex((lesson) => lesson.id === lessonId);
  if (lessons.length > 0 && (index < 0 || statuses[index].state === "locked")) {
    // Opens the lesson to continue with, or the first one of a finished course.
    // The address names the lesson, so that completing it doesn't replace the
    // page with the next one before the student has seen the result.
    index = Math.max(
      0,
      statuses.findIndex(({ state }) => state === "open"),
    );
    redirect(`/courses/${id}?lesson=${lessons[index].id}`);
  }
  const quiz =
    index >= 0 && statuses[index].hasQuiz
      ? await getQuiz(lessons[index].id)
      : [];
  const completedCount = statuses.filter(
    ({ state }) => state === "completed",
  ).length;

  return (
    <div data-wide>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        {isAdmin ? (
          <BackLink href={`/admin/courses/${id}`}>Back to lessons</BackLink>
        ) : (
          <BackLink href="/courses">Back to Courses</BackLink>
        )}
        <p
          className={`mb-4 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
            isAdmin
              ? "bg-accent-soft text-accent-strong"
              : "bg-teal-brand-soft text-teal-brand-strong"
          }`}
        >
          {isAdmin
            ? "Preview: every lesson is open"
            : `Course Progress: ${completedCount} / ${lessons.length} completed`}
        </p>
      </div>
      <LessonPlayer
        course={course}
        statuses={statuses}
        index={index}
        quiz={quiz}
        isPreview={isAdmin}
      />
    </div>
  );
}
