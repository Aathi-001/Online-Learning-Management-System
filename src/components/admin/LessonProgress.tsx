import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  JUST_STARTED_BELOW,
  progressPercent,
} from "@/lib/courses/progress";
import type { CourseProgress } from "@/lib/courses/types";

interface LessonProgressProps {
  progress: CourseProgress;
  /** Read out by screen readers. */
  label: string;
}

/** Completed lessons as text, a percentage and a bar. */
export function LessonProgress({ progress, label }: LessonProgressProps) {
  const { lessonCount, completedCount } = progress;
  const percent = progressPercent(progress);
  const early = percent < JUST_STARTED_BELOW;
  const color =
    percent === 0
      ? "text-accent-strong"
      : early
        ? "text-amber-700"
        : "text-teal-brand-strong";

  return (
    <>
      <div className="mb-1.5 flex justify-between gap-3 whitespace-nowrap">
        <span className="font-medium text-slate-900">
          {completedCount} / {lessonCount}{" "}
          {lessonCount === 1 ? "lesson" : "lessons"}
        </span>
        <span className={`font-semibold ${color}`}>{percent}%</span>
      </div>
      <ProgressBar
        percent={percent}
        color={early ? "blue" : "teal"}
        label={label}
      />
    </>
  );
}
