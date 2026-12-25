"use client";

import { useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatGrid } from "@/components/ui/StatGrid";
import { cardClass, controlClass } from "@/components/ui/styles";
import {
  average,
  isCompleted,
  PASS_MARK,
  progressPercent,
  progressStatus,
  type ProgressStatus,
} from "@/lib/courses/progress";
import type { StudentProgress } from "@/lib/courses/types";

const STATUS_STYLES: Record<
  ProgressStatus,
  { badge: string; percent: string; bar: "teal" | "blue" }
> = {
  Completed: {
    badge: "border-transparent bg-teal-brand-soft text-teal-brand-strong",
    percent: "text-teal-brand-strong",
    bar: "teal",
  },
  "In Progress": {
    badge: "border-transparent bg-accent-soft text-accent-strong",
    percent: "text-teal-brand-strong",
    bar: "teal",
  },
  "Just Started": {
    badge: "border-amber-300 bg-amber-50 text-amber-800",
    percent: "text-amber-700",
    bar: "blue",
  },
};

function formatPercent(value: number | null): string {
  return value === null ? "–" : `${value}%`;
}

function StudentStats({ rows }: { rows: StudentProgress[] }) {
  const students = new Set(rows.map((row) => row.studentId));
  const trackCount = new Set(rows.map((row) => row.track).filter(Boolean)).size;
  // A course without lessons has no progress to measure.
  const progress = average(
    rows.filter((row) => row.lessonCount > 0).map(progressPercent),
  );
  const quizScore = average(
    rows.flatMap((row) => (row.quizScore === null ? [] : [row.quizScore])),
  );

  return (
    <StatGrid
      stats={[
        {
          label: "Enrolled Students",
          value: students.size.toLocaleString("en-US"),
          color: "text-slate-900",
          note: `Across ${trackCount} ${trackCount === 1 ? "track" : "tracks"}`,
          noteColor: "text-teal-brand-strong",
        },
        {
          label: "Avg. Course Progress",
          value: formatPercent(progress),
          color: "text-accent",
          note: "Lessons completed",
        },
        {
          label: "Avg. Quiz Score",
          value: formatPercent(quizScore),
          color: "text-teal-brand",
          note: `Pass mark: ${PASS_MARK}%`,
        },
        {
          label: "Completed Courses",
          value: rows.filter(isCompleted).length.toLocaleString("en-US"),
          color: "text-slate-900",
          note: "100% finished",
        },
      ]}
    />
  );
}

function StudentRow({ row }: { row: StudentProgress }) {
  const percent = progressPercent(row);
  const status = progressStatus(row);
  const styles = STATUS_STYLES[status];

  return (
    <tr className="border-t border-slate-200 *:px-4 *:py-4 *:first:pl-5 *:last:pr-5 sm:*:first:pl-7 sm:*:last:pr-7">
      <th scope="row" className="max-w-72 min-w-56 font-normal">
        <span className="block font-semibold [overflow-wrap:anywhere] text-slate-900">
          {row.name || "No name"}
        </span>
        <span className="block text-xs [overflow-wrap:anywhere] text-slate-500">
          {row.email}
        </span>
      </th>
      <td>
        {row.track ? (
          <span className="inline-block max-w-48 rounded-lg bg-accent-soft px-2.5 py-1 [overflow-wrap:anywhere] text-accent-strong">
            {row.track}
          </span>
        ) : (
          <span className="text-slate-500">None</span>
        )}
      </td>
      <td className="max-w-72 min-w-44 [overflow-wrap:anywhere] text-slate-800">
        {row.courseTitle}
      </td>
      <td className="w-56">
        <div className="mb-1.5 flex justify-between gap-3 whitespace-nowrap">
          <span className="font-medium text-slate-900">
            {row.completedCount} / {row.lessonCount}{" "}
            {row.lessonCount === 1 ? "lesson" : "lessons"}
          </span>
          <span className={`font-semibold ${styles.percent}`}>{percent}%</span>
        </div>
        <ProgressBar
          percent={percent}
          color={styles.bar}
          label={`Progress of ${row.name || row.email} in ${row.courseTitle}`}
        />
      </td>
      <td className="font-bold text-slate-900">
        {row.quizScore === null ? (
          <span className="font-normal text-slate-500">No quiz yet</span>
        ) : (
          `${row.quizScore}%`
        )}
      </td>
      <td>
        <span
          className={`inline-block rounded-full border px-2.5 py-1 font-medium whitespace-nowrap ${styles.badge}`}
        >
          {status}
          {status === "Completed" && <span aria-hidden="true"> ✓</span>}
        </span>
      </td>
    </tr>
  );
}

interface StudentMonitorProps {
  rows: StudentProgress[];
  /** The names of all tracks. */
  tracks: string[];
}

/** The Students tab: totals, and a table with each student in each course. */
export function StudentMonitor({ rows, tracks }: StudentMonitorProps) {
  const [search, setSearch] = useState("");
  const [chosenTrack, setChosenTrack] = useState("");
  // The chosen track can disappear when an admin deletes it.
  const track = tracks.includes(chosenTrack) ? chosenTrack : "";

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = rows.filter((row) => {
    const text = `${row.name} ${row.email}`.toLowerCase();
    return (
      (!track || row.track === track) &&
      words.every((word) => text.includes(word))
    );
  });

  return (
    <>
      <StudentStats rows={rows} />

      <section
        aria-labelledby="student-progress"
        className={`${cardClass} mt-8 overflow-hidden`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">
          <h2 id="student-progress" className="text-lg font-bold text-slate-900">
            Student Progress Monitor
          </h2>
          <div className="flex w-full flex-col gap-3 min-[480px]:flex-row sm:w-auto">
            <input
              type="search"
              aria-label="Search students by name or email"
              placeholder="Search name or email…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${controlClass} h-11 sm:w-56`}
            />
            <select
              aria-label="Filter by registered track"
              value={track}
              onChange={(event) => setChosenTrack(event.target.value)}
              className={`${controlClass} h-11 sm:w-56`}
            >
              <option value="">All Tracks</option>
              {tracks.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-200">
          {rows.length === 0 ? (
            <EmptyState title="No enrolled students yet">
              Students appear here as soon as they enroll in a course.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState title="No matching students">
              Try another search or track.
            </EmptyState>
          ) : (
            // Scrolls sideways on small screens, also with the keyboard.
            <div
              role="region"
              aria-labelledby="student-progress"
              tabIndex={0}
              className="relative overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            >
              <table className="w-full min-w-[1040px] text-left text-sm">
                <thead className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase">
                  <tr className="*:px-4 *:py-4 *:font-semibold *:first:pl-5 *:last:pr-5 sm:*:first:pl-7 sm:*:last:pr-7">
                    <th scope="col">Student</th>
                    <th scope="col">Registered track</th>
                    <th scope="col">Course</th>
                    <th scope="col">Progress</th>
                    <th scope="col">Avg. quiz score</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((row) => (
                    <StudentRow
                      key={`${row.studentId} ${row.courseId}`}
                      row={row}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
