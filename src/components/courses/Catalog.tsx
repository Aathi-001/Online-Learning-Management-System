"use client";

import Link from "next/link";
import { useState } from "react";
import { EnrollButton } from "@/components/courses/EnrollButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClass, cardClass } from "@/components/ui/styles";
import type { CatalogCourse } from "@/lib/courses/types";

const COVER_COLORS = ["bg-slate-900", "bg-teal-brand", "bg-accent"];

function contentSummary({ lessonCount, hasVideos, hasPdfs }: CatalogCourse) {
  const count = `${lessonCount} ${lessonCount === 1 ? "Lesson" : "Lessons"}`;
  const kinds = [hasVideos && "Videos", hasPdfs && "PDFs"].filter(Boolean);
  return kinds.length > 0 ? `${count} · ${kinds.join(" + ")}` : count;
}

function CourseCard({
  course,
  coverColor,
  isAdmin,
}: {
  course: CatalogCourse;
  coverColor: string;
  isAdmin: boolean;
}) {
  return (
    <li className={`${cardClass} flex min-w-0 flex-col overflow-hidden`}>
      <div
        className={`relative flex min-h-40 flex-col justify-between gap-6 p-5 text-white sm:min-h-44 sm:p-6 ${coverColor}`}
      >
        {course.thumbnailUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- admins can link to any site */}
            <img
              src={course.thumbnailUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover"
            />
            {/* Keeps the title readable on any image. */}
            <div className="absolute inset-0 bg-slate-900/60" />
          </>
        )}
        <p className="relative max-w-full self-start rounded-lg bg-black/25 px-2.5 py-1 text-xs font-medium [overflow-wrap:anywhere]">
          {course.track}
        </p>
        <h2 className="relative text-xl font-bold [overflow-wrap:anywhere]">
          {course.title}
        </h2>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="mb-4 line-clamp-3 leading-7 [overflow-wrap:anywhere] text-slate-600">
          {course.description}
        </p>
        <div className="mt-auto mb-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-slate-500">
          <span>{contentSummary(course)}</span>
          {course.enrolled ? (
            <span className="font-semibold text-teal-brand-strong">
              Enrolled
            </span>
          ) : (
            <span>Free Track</span>
          )}
        </div>
        {course.enrolled || isAdmin ? (
          <Link
            href={`/courses/${course.id}`}
            aria-label={`${isAdmin ? "Preview" : "Continue learning"}: ${course.title}`}
            className={`w-full ${buttonClass.blue}`}
          >
            {isAdmin ? "Preview Course" : "Continue Learning"}
            <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <EnrollButton courseId={course.id} courseTitle={course.title} />
        )}
      </div>
    </li>
  );
}

interface CatalogProps {
  courses: CatalogCourse[];
  /** The names of all tracks, also those without courses. */
  tracks: string[];
  /** Admins can preview courses, but only students can enroll. */
  isAdmin: boolean;
}

export function Catalog({ courses, tracks, isAdmin }: CatalogProps) {
  const [chosenTrack, setChosenTrack] = useState<string | null>(null);
  // The chosen track can disappear when an admin deletes it.
  const track =
    chosenTrack !== null && tracks.includes(chosenTrack) ? chosenTrack : null;
  const visible = courses.filter(
    (course) => track === null || course.track === track,
  );

  return (
    <>
      <PageHeader
        title="Explore Courses"
        description="Structured video lessons and concise PDF notes curated for you."
      >
        {courses.length > 0 && tracks.length > 0 && (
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
                aria-pressed={option === track}
                onClick={() => setChosenTrack(option)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap ${
                  option === track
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

      {courses.length === 0 ? (
        <div className={`${cardClass} mt-8`}>
          <EmptyState title="No courses yet">
            {isAdmin
              ? "Published courses appear here. Publish one in the admin panel."
              : "New courses appear here as soon as they are published."}
          </EmptyState>
        </div>
      ) : visible.length === 0 ? (
        <div className={`${cardClass} mt-8`}>
          <EmptyState title="No courses in this track yet">
            Choose another track, or check back later.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3 xl:gap-8">
          {visible.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              coverColor={
                COVER_COLORS[tracks.indexOf(course.track) % COVER_COLORS.length]
              }
              isAdmin={isAdmin}
            />
          ))}
        </ul>
      )}
    </>
  );
}
