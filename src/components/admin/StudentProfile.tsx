import { TrackBadge } from "@/components/admin/TrackBadge";
import { cardClass } from "@/components/ui/styles";
import {
  formatPercent,
  initial,
  overallProgress,
  progressPercent,
} from "@/lib/courses/progress";
import type { Student, StudentCourseDetail } from "@/lib/courses/types";

interface StudentProfileProps {
  student: Student<StudentCourseDetail>;
  /** The names of all tracks. */
  tracks: string[];
}

/** Who the student is, their registered track, and their totals. */
export function StudentProfile({ student, tracks }: StudentProfileProps) {
  const { name, email, track, courses } = student;
  const overall = overallProgress(courses);
  const stats = [
    {
      label: "Enrolled",
      value: `${courses.length} ${courses.length === 1 ? "Course" : "Courses"}`,
      color: "text-slate-900",
    },
    {
      label: "Avg. Progress",
      value: formatPercent(
        overall.lessonCount > 0 ? progressPercent(overall) : null,
      ),
      color: "text-accent",
    },
    {
      label: "Avg. Quiz",
      value: formatPercent(overall.quizScore),
      color: "text-teal-brand",
    },
  ];

  return (
    <section
      aria-labelledby="student-name"
      className={`${cardClass} mt-4 flex flex-col gap-6 p-5 sm:p-7 xl:flex-row xl:items-center`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-xl font-bold text-white sm:size-16"
        >
          {initial(name || email)}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1
              id="student-name"
              className="text-xl font-bold [overflow-wrap:anywhere] text-slate-900"
            >
              {name || "No name"}
            </h1>
            <TrackBadge track={track} tracks={tracks} />
          </div>
          <p className="mt-1 [overflow-wrap:anywhere] text-slate-500">{email}</p>
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-5 gap-y-4 sm:gap-x-8 border-t border-slate-200 pt-5 xl:border-t-0 xl:border-l xl:py-1 xl:pl-8">
        {stats.map(({ label, value, color }) => (
          <div key={label}>
            <dt className="text-xs font-medium tracking-wider whitespace-nowrap text-slate-500 uppercase">
              {label}
            </dt>
            <dd className={`mt-1 text-xl font-bold whitespace-nowrap ${color}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
