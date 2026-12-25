"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { CellLabel, tableClass } from "@/components/admin/AdminTable";
import { LessonProgress } from "@/components/admin/LessonProgress";
import {
  TableToolbar,
  useTableFilters,
} from "@/components/admin/TableToolbar";
import { TrackBadge } from "@/components/admin/TrackBadge";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { paginate, Pagination } from "@/components/ui/Pagination";
import { cardClass } from "@/components/ui/styles";
import {
  formatPercent,
  initial,
  isCompleted,
  overallProgress,
  progressStatus,
} from "@/lib/courses/progress";
import type { Student } from "@/lib/courses/types";

/** Students who haven't started are found under Just Started. */
const STATUS_FILTERS = ["Completed", "In Progress", "Just Started"].map(
  (status) => ({ value: status, label: status }),
);

const AVATAR_COLORS = [
  "bg-accent-soft text-accent-strong",
  "bg-teal-brand-soft text-teal-brand-strong",
  "bg-amber-100 text-amber-800",
];

/** Always the same color for the same student. */
function avatarColor(id: string): string {
  return AVATAR_COLORS[parseInt(id.slice(-6), 16) % AVATAR_COLORS.length];
}

function matchesStatus(student: Student, filter: string): boolean {
  if (!filter) return true;
  const status = progressStatus(overallProgress(student.courses));
  return (status === "Not Started" ? "Just Started" : status) === filter;
}

function StudentRow({
  student,
  tracks,
}: {
  student: Student;
  tracks: string[];
}) {
  const router = useRouter();
  const { id, name, email, track, courses } = student;
  const href = `/admin/students/${id}`;
  const overall = overallProgress(courses);
  const doneCount = courses.filter(isCompleted).length;

  function openStudent(event: MouseEvent<HTMLElement>) {
    // The name and the menu handle their own clicks. Selecting text, such as the
    // email, is not a click on the row.
    if (
      (event.target as Element).closest('a, button, [role="menu"]') ||
      window.getSelection()?.toString()
    ) {
      return;
    }
    if (event.metaKey || event.ctrlKey) window.open(href, "_blank", "noopener");
    else router.push(href);
  }

  return (
    <tr
      onClick={openStudent}
      className={`cursor-pointer grid-cols-2 hover:bg-slate-50 sm:grid-cols-[1fr_1fr_1.5fr_auto] ${tableClass.row}`}
    >
      <th scope="row" className="col-span-full font-normal">
        <span className={tableClass.title}>
          <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-full font-semibold ${avatarColor(id)}`}
          >
            {initial(name || email)}
          </span>
          <span className="min-w-0">
            <Link
              href={href}
              className="font-semibold [overflow-wrap:anywhere] text-accent hover:underline"
            >
              {name || "No name"}
            </Link>
            <span className="block text-xs [overflow-wrap:anywhere] text-slate-500">
              {email}
            </span>
          </span>
        </span>
      </th>
      <td className="min-w-0">
        <CellLabel>Track</CellLabel>
        <TrackBadge track={track} tracks={tracks} />
      </td>
      <td className="xl:whitespace-nowrap">
        <CellLabel>Enrolled courses</CellLabel>
        {courses.length} {courses.length === 1 ? "Course" : "Courses"}{" "}
        <span
          className={doneCount > 0 ? "text-teal-brand-strong" : "text-slate-500"}
        >
          · {doneCount} done
        </span>
      </td>
      <td className="col-span-2 sm:col-span-1 xl:w-60">
        <CellLabel>Overall progress</CellLabel>
        <LessonProgress
          progress={overall}
          label={`Overall progress of ${name || email}`}
        />
      </td>
      <td className="font-bold text-slate-900">
        <CellLabel>Avg quiz</CellLabel>
        {overall.quizScore === null ? (
          <span className="font-normal text-slate-500">No quiz yet</span>
        ) : (
          formatPercent(overall.quizScore)
        )}
      </td>
      <td className={tableClass.action}>
        <ActionMenu
          label={`Actions for ${name || email}`}
          items={[{ label: "View Details", icon: "view", href }]}
        />
      </td>
    </tr>
  );
}

interface StudentMonitorProps {
  students: Student[];
  /** The names of all tracks. */
  tracks: string[];
}

/** The Students tab: one row for each student. */
export function StudentMonitor({ students, tracks }: StudentMonitorProps) {
  const filters = useTableFilters(tracks);
  const visible = students.filter(
    (student) =>
      (!filters.track || student.track === filters.track) &&
      matchesStatus(student, filters.status) &&
      filters.matchesSearch(`${student.name} ${student.email}`),
  );
  const { rows, ...pages } = paginate(
    visible,
    filters.page,
    filters.pageSize,
  );

  return (
    <section
      aria-labelledby="student-progress"
      className={`${cardClass} mt-8 overflow-hidden`}
    >
      <TableToolbar
        title="Student Progress Monitor"
        titleId="student-progress"
        count={`${students.length} ${students.length === 1 ? "student" : "students"}`}
        searchLabel="Search students by name or email"
        searchPlaceholder="Search name or email…"
        tracks={tracks}
        statuses={STATUS_FILTERS}
        filters={filters}
      />

      <div className="border-t border-slate-200">
        {students.length === 0 ? (
          <EmptyState title="No students yet">
            Students appear here as soon as they register.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState title="No matching students">
            Try another search, track or status.
          </EmptyState>
        ) : (
          <>
            <table className={tableClass.table}>
              <thead className={tableClass.head}>
                <tr className={tableClass.headRow}>
                  <th scope="col">Student</th>
                  <th scope="col">Track</th>
                  <th scope="col">Enrolled courses</th>
                  <th scope="col">Overall progress</th>
                  <th scope="col">Avg quiz</th>
                  <th scope="col" className="text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className={tableClass.body}>
                {rows.map((student) => (
                  <StudentRow
                    key={student.id}
                    student={student}
                    tracks={tracks}
                  />
                ))}
              </tbody>
            </table>
            <Pagination
              pages={pages}
              noun="students"
              onChange={filters.setPage}
              pageSize={filters.pageSize}
              onPageSizeChange={filters.setPageSize}
            />
          </>
        )}
      </div>
    </section>
  );
}
