import type { CourseProgress } from "@/lib/courses/types";

/** In percent. submit_quiz in 0004_quizzes_progress.sql uses the same number. */
export const PASS_MARK = 60;

/** Below this many percent, the admin table says "Just Started". */
const JUST_STARTED_BELOW = 25;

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

export type ProgressStatus = "Completed" | "In Progress" | "Just Started";

export function progressStatus(progress: CourseProgress): ProgressStatus {
  if (isCompleted(progress)) return "Completed";
  return progressPercent(progress) < JUST_STARTED_BELOW
    ? "Just Started"
    : "In Progress";
}

/** Returns null when there is nothing to average. */
export function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length,
  );
}
