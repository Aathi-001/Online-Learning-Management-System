import type {
  AdminCourse,
  AdminStats,
  CourseProgress,
  Student,
} from "@/lib/courses/types";

/** In percent. submit_quiz in 0004_quizzes_progress.sql uses the same number. */
export const PASS_MARK = 60;

/** Below this many percent, the admin pages say "Just Started". */
export const JUST_STARTED_BELOW = 25;

export function isCompleted({ lessonCount, completedCount }: CourseProgress) {
  return lessonCount > 0 && completedCount >= lessonCount;
}

/** Only a completed course gets 100, so 199 of 200 lessons is 99%. */
export function progressPercent(progress: CourseProgress): number {
  if (isCompleted(progress)) return 100;
  const { lessonCount, completedCount } = progress;
  if (lessonCount === 0) return 0;
  return Math.min(99, Math.round((completedCount / lessonCount) * 100));
}

export type ProgressStatus =
  | "Completed"
  | "In Progress"
  | "Just Started"
  | "Not Started";

export function progressStatus(progress: CourseProgress): ProgressStatus {
  if (isCompleted(progress)) return "Completed";
  if (progressPercent(progress) >= JUST_STARTED_BELOW) return "In Progress";
  // A failed quiz completes nothing, but it is a start.
  return progress.completedCount === 0 && progress.quizScore === null
    ? "Not Started"
    : "Just Started";
}

/** Returns null when there is nothing to average. */
export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}

export function formatPercent(value: number | null): string {
  return value === null ? "–" : `${value}%`;
}

/** The first letter of a name, for a round avatar. */
export function initial(name: string): string {
  return [...name][0]?.toUpperCase() ?? "";
}

/** All courses of a student as one: every lesson, and the average quiz score. */
export function overallProgress(courses: CourseProgress[]): CourseProgress {
  const sum = (key: "lessonCount" | "completedCount") =>
    courses.reduce((total, course) => total + course[key], 0);
  return {
    lessonCount: sum("lessonCount"),
    completedCount: sum("completedCount"),
    quizScore: average(courses.flatMap(({ quizScore }) => quizScore ?? [])),
  };
}

/** The averages count each student once, with the numbers of their table row. */
export function adminStats(
  students: Student[],
  courses: AdminCourse[],
): AdminStats {
  const overall = students.map((student) => overallProgress(student.courses));
  const published = courses.filter(({ status }) => status === "published");
  return {
    students: students.length,
    activeTracks: new Set(students.flatMap(({ track }) => track ?? [])).size,
    // Without lessons there is no progress to measure.
    progress: average(
      overall.filter(({ lessonCount }) => lessonCount > 0).map(progressPercent),
    ),
    quizScore: average(overall.flatMap(({ quizScore }) => quizScore ?? [])),
    published: published.length,
    drafts: courses.length - published.length,
  };
}
