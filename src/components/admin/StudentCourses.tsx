import { CellLabel, tableClass } from "@/components/admin/AdminTable";
import { LessonProgress } from "@/components/admin/LessonProgress";
import { EmptyState } from "@/components/ui/EmptyState";
import { cardClass } from "@/components/ui/styles";
import { progressStatus, type ProgressStatus } from "@/lib/courses/progress";
import type { StudentCourseDetail } from "@/lib/courses/types";

const STATUS_STYLES: Record<ProgressStatus, string> = {
  Completed: "border-transparent bg-teal-brand-soft text-teal-brand-strong",
  "In Progress": "border-transparent bg-accent-soft text-accent-strong",
  "Just Started": "border-amber-300 bg-amber-50 text-amber-800",
  "Not Started": "border-amber-300 bg-amber-50 text-amber-800",
};

interface StudentCoursesProps {
  courses: StudentCourseDetail[];
  /** Courses of other tracks are hidden from the student. */
  studentTrack: string | null;
}

/** The progress and quiz score of one student in each course. */
export function StudentCourses({ courses, studentTrack }: StudentCoursesProps) {
  return (
    <section
      aria-labelledby="student-courses"
      className={`${cardClass} mt-6 overflow-hidden`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-5 sm:px-7">
        <h2 id="student-courses" className="text-lg font-bold text-slate-900">
          Enrolled Courses &amp; Quiz Breakdown
        </h2>
        <p className="text-sm text-slate-500">Live progress per course</p>
      </div>

      <div className="border-t border-slate-200">
        {courses.length === 0 ? (
          <EmptyState title="No enrolled courses yet">
            Courses appear here as soon as this student enrolls.
          </EmptyState>
        ) : (
          <table className={tableClass.table}>
            <thead className={tableClass.head}>
              <tr className={tableClass.headRow}>
                <th scope="col">Course title</th>
                <th scope="col">Lessons progress</th>
                <th scope="col">Best quiz score</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody className={tableClass.body}>
              {courses.map((course) => {
                const status = progressStatus(course);
                return (
                  <tr
                    key={course.courseId}
                    className={`grid-cols-2 sm:grid-cols-[2fr_2fr_1fr_1fr] ${tableClass.row}`}
                  >
                    <th
                      scope="row"
                      className="col-span-2 font-normal sm:col-span-1 xl:w-2/5"
                    >
                      <span className="font-semibold capitalize [overflow-wrap:anywhere] text-slate-900">
                        {course.courseTitle}
                      </span>
                      {course.track !== studentTrack && (
                        <span className="mt-1 block text-xs [overflow-wrap:anywhere] text-slate-500">
                          Hidden from the student: {course.track} track
                        </span>
                      )}
                    </th>
                    <td className="col-span-2 sm:col-span-1 xl:w-1/4">
                      <CellLabel>Lessons progress</CellLabel>
                      <LessonProgress
                        progress={course}
                        label={`Progress in ${course.courseTitle}`}
                      />
                    </td>
                    <td className="font-bold text-slate-900">
                      <CellLabel>Best quiz score</CellLabel>
                      {course.quizScore === null ? (
                        <span className="font-normal text-slate-500">
                          No quiz yet
                        </span>
                      ) : (
                        `${course.quizScore}%`
                      )}
                    </td>
                    <td>
                      <CellLabel>Status</CellLabel>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-1 font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
                      >
                        {status}
                        {status === "Completed" && (
                          <span aria-hidden="true"> ✓</span>
                        )}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
