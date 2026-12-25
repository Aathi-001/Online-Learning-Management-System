"use client";

import { useState } from "react";
import type { Course } from "@/lib/courses/types";

/** Up to two letters that stand in for a missing thumbnail. */
function initials(title: string): string {
  const words = title.split(/\s+/).filter((word) => /^[\p{L}\p{N}]/u.test(word));
  return words
    .slice(0, 2)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

/** The course image, or null when there is none or it can't be loaded. */
function useCourseImage(url: string | null) {
  // Remembers the link, so that a corrected one is tried again.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || url === failedUrl) return null;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- admins can link to any site
    <img
      key={url}
      // The image can fail before React is ready to hear the error event.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setFailedUrl(url);
      }}
      src={url}
      alt=""
      loading="lazy"
      // Some sites refuse images that are shown on another site.
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(url)}
      className="absolute inset-0 size-full object-cover"
    />
  );
}

function BookIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 6.5C9.8 5 6.5 4.5 2.5 4.5v14c4 0 7.3.5 9.5 2 2.2-1.5 5.5-2 9.5-2v-14c-4 0-7.3.5-9.5 2Zm0 0v14" />
    </svg>
  );
}

/** The top of a catalog card, with the track and the title. */
export function CourseCover({ course }: { course: Course }) {
  const image = useCourseImage(course.thumbnailUrl);
  return (
    <div
      className={`relative flex min-h-40 flex-col justify-between gap-6 overflow-hidden p-5 sm:min-h-44 sm:p-6 ${
        image ? "bg-slate-900 text-white" : "bg-cover-soft text-slate-900"
      }`}
    >
      {image ? (
        <>
          {image}
          {/* Keeps the title readable on any image. */}
          <div className="absolute inset-0 bg-slate-900/60" />
        </>
      ) : (
        <BookIcon className="absolute -right-4 -bottom-5 size-32 text-accent/20" />
      )}
      <p
        className={`relative max-w-full self-start rounded-lg px-2.5 py-1 text-xs font-medium [overflow-wrap:anywhere] ${
          image ? "bg-black/25" : "bg-white text-accent-strong"
        }`}
      >
        {course.track}
      </p>
      <h2 className="relative text-xl font-bold capitalize [overflow-wrap:anywhere]">
        {course.title}
      </h2>
    </div>
  );
}

/** The small image in the admin's course table. */
export function CourseThumbnail({ course }: { course: Course }) {
  const image = useCourseImage(course.thumbnailUrl);
  return (
    <span className="relative flex h-10 w-13 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cover-soft text-xs font-bold text-slate-900">
      {image ?? (initials(course.title) || <BookIcon className="size-5" />)}
    </span>
  );
}
