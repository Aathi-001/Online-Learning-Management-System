"use client";

import Link from "next/link";
import { useState } from "react";
import { CourseCover } from "@/components/courses/CourseThumbnail";
import { EnrollButton } from "@/components/courses/EnrollButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { isCompleted, progressPercent } from "@/lib/courses/progress";
import type { CatalogCourse, CourseProgress } from "@/lib/courses/types";

function contentSummary({ lessonCount, hasVideos, hasPdfs }: CatalogCourse) {
  const count = `${lessonCount} ${lessonCount === 1 ? "Lesson" : "Lessons"}`;
  const kinds = [hasVideos && "Videos", hasPdfs && "PDFs"].filter(Boolean);
  return kinds.length > 0 ? `${count} · ${kinds.join(" + ")}` : count;
}

/** The lower part of the card for a course that the student is enrolled in. */
function EnrolledContent({
  course,
  progress,
}: {
  course: CatalogCourse;
  progress: CourseProgress;
}) {
  const { lessonCount, completedCount, quizScore } = progress;
  const completed = isCompleted(progress);
  const percent = progressPercent(progress);

  return (
    <div className="mt-auto">
      <p className="mb-2 flex justify-between gap-4 text-sm">
        {completed ? (
          <span className="font-semibold text-teal-brand-strong">
            Completed{quizScore !== null && ` · Quiz ${quizScore}%`}
            <span aria-hidden="true"> ✓</span>
          </span>
        ) : (
          <span className="text-slate-500">
            {lessonCount === 0
              ? "No lessons yet"
              : `${completedCount} of ${lessonCount} ${lessonCount === 1 ? "lesson" : "lessons"} completed`}
          </span>
        )}
        <span className="font-semibold text-teal-brand-strong">{percent}%</span>
      </p>
      <ProgressBar percent={percent} label={`Progress in ${course.title}`} />
      <Link
        href={`/courses/${course.id}`}
        aria-label={`${completed ? "Review lessons" : "Continue learning"}: ${course.title}`}
        className={`mt-5 w-full ${completed ? buttonClass.tealSoft : buttonClass.blue}`}
      >
        {completed ? (
          "Review Lessons"
        ) : (
          <>
            Continue Learning <span aria-hidden="true">→</span>
          </>
        )}
      </Link>
    </div>
  );
}

function CourseCard({
  course,
  isAdmin,
}: {
  course: CatalogCourse;
  isAdmin: boolean;
}) {
  return (
    <li className={`${cardClass} flex min-w-0 flex-col overflow-hidden`}>
      <CourseCover course={course} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {course.progress ? (
          <EnrolledContent course={course} progress={course.progress} />
        ) : (
          <>
            <p className="mb-4 line-clamp-3 leading-7 [overflow-wrap:anywhere] text-slate-600">
              {course.description}
            </p>
            <div className="mt-auto mb-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-slate-500">
              <span>{contentSummary(course)}</span>
              <span>Free Track</span>
            </div>
            {isAdmin ? (
              <Link
                href={`/courses/${course.id}`}
                aria-label={`Preview: ${course.title}`}
                className={`w-full ${buttonClass.blue}`}
              >
                Preview Course <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <EnrollButton courseId={course.id} courseTitle={course.title} />
            )}
          </>
        )}
      </div>
    </li>
  );
}

interface CatalogProps {
  /** For a student, only the courses of their registered track. */
  courses: CatalogCourse[];
  isAdmin: boolean;
  /** The student's registered track. */
  myTrack: string | null;
  /** The names of all tracks, for the admin's filter. */
  tracks: string[];
}

/** Students see their own track. Admins preview every published course. */
export function Catalog({ courses, isAdmin, myTrack, tracks }: CatalogProps) {
  // Null stands for all tracks.
  const [chosenTrack, setChosenTrack] = useState<string | null>(null);
  // The chosen track can disappear when an admin deletes it.
  const filter =
    chosenTrack !== null && tracks.includes(chosenTrack) ? chosenTrack : null;
  const visible = courses.filter(
    (course) => filter === null || course.track === filter,
  );

  return (
    <>
      <PageHeader
        title="Explore Courses"
        description={
          myTrack ? (
            <>
              Courses for your registered track{" "}
              <strong className="font-semibold text-accent-strong">
                {myTrack}
              </strong>
            </>
          ) : (
            "Structured video lessons and concise PDF notes curated for you."
          )
        }
      >
        {isAdmin && courses.length > 0 && (
          // Scrolls sideways when the tracks don't fit. The padding keeps the
          // focus outline from being cut off.
          <div
            role="group"
            aria-label="Filter by track"
            className="-m-1 flex max-w-[calc(100%+0.5rem)] gap-2.5 overflow-x-auto p-1"
          >
            {[null, ...tracks].map((option) => (
              <button
                key={option ?? ""}
                type="button"
                aria-pressed={option === filter}
                onClick={() => setChosenTrack(option)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap ${
                  option === filter
                    ? "border-accent bg-accent text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                {option ?? "All Tracks"}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      {visible.length === 0 ? (
        <div className={`${cardClass} mt-6`}>
          <NoCourses isAdmin={isAdmin} myTrack={myTrack} filter={filter} />
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((course) => (
            <CourseCard key={course.id} course={course} isAdmin={isAdmin} />
          ))}
        </ul>
      )}
    </>
  );
}

function NoCourses({
  isAdmin,
  myTrack,
  filter,
}: Pick<CatalogProps, "isAdmin" | "myTrack"> & { filter: string | null }) {
  if (filter) {
    return (
      <EmptyState title="No courses in this track yet">
        Choose another track to see its courses.
      </EmptyState>
    );
  }
  if (isAdmin) {
    return (
      <EmptyState title="No courses yet">
        Published courses appear here. Publish one in the admin panel.
      </EmptyState>
    );
  }
  if (!myTrack) {
    return (
      <EmptyState title="Your account has no learning track">
        Courses appear here once you have a track. Please contact your
        administrator.
      </EmptyState>
    );
  }
  return (
    <EmptyState title="No courses in your track yet">
      New courses appear here as soon as they are published.
    </EmptyState>
  );
}
