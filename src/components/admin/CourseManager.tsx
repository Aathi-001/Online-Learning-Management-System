"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { TrackManager } from "@/components/admin/TrackManager";
import { StatusBadge } from "@/components/courses/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import {
  FormDialog,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClass, cardClass, controlClass } from "@/components/ui/styles";
import { deleteCourse, saveCourse, setCourseStatus } from "@/lib/courses/actions";
import type { AdminCourse, CourseInput, Track } from "@/lib/courses/types";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from "@/lib/courses/validation";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  // Fixed, so that the server and the browser show the same date.
  timeZone: "UTC",
});

/** Up to three letters that stand in for a missing thumbnail. */
function initials(title: string): string {
  const words = title.split(/\s+/).filter((word) => /^[\p{L}\p{N}]/u.test(word));
  return words
    .slice(0, 2)
    .map((word) => [...word][0])
    .join("")
    .toUpperCase();
}

type OpenDialog =
  | { type: "create" | "tracks" }
  | { type: "edit" | "delete"; course: AdminCourse }
  | null;

interface CourseManagerProps {
  courses: AdminCourse[];
  tracks: Track[];
  /** The statistics, which sit between the title and the table. */
  children: React.ReactNode;
}

export function CourseManager({
  courses,
  tracks,
  children,
}: CourseManagerProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = courses.filter((course) => {
    const text = `${course.title} ${course.track}`.toLowerCase();
    return (
      (status === "all" || course.status === status) &&
      words.every((word) => text.includes(word))
    );
  });
  const edited = dialog?.type === "edit" ? dialog.course : null;
  const deleted = dialog?.type === "delete" ? dialog.course : null;

  function toggleStatus(course: AdminCourse) {
    setError(undefined);
    startTransition(async () => {
      const result = await setCourseStatus(
        course.id,
        course.status === "published" ? "draft" : "published",
      );
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <>
      <PageHeader
        title="Course Management"
        description="Create courses, add videos & PDFs, and manage publish status."
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setDialog({ type: "tracks" })}
            className={buttonClass.outline}
          >
            Manage Tracks
          </button>
          <button
            type="button"
            onClick={() => setDialog({ type: "create" })}
            className={buttonClass.teal}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
            Create New Course
          </button>
        </div>
      </PageHeader>

      {children}

      <section
        aria-labelledby="all-courses"
        className={`${cardClass} mt-8 overflow-hidden`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7">
          <h2 id="all-courses" className="text-lg font-bold text-slate-900">
            All Courses
          </h2>
          <div className="flex w-full flex-col gap-3 min-[480px]:flex-row sm:w-auto">
            <input
              type="search"
              aria-label="Search courses"
              placeholder="Search courses…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={`${controlClass} h-11 sm:w-56`}
            />
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className={`${controlClass} h-11 min-[480px]:w-40`}
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className={error && "px-5 pb-4 sm:px-7"}>
          <ErrorMessage message={error} />
        </div>

        <div className="border-t border-slate-200">
          {courses.length === 0 ? (
            <EmptyState
              title="No courses yet"
              action={
                <button
                  type="button"
                  onClick={() => setDialog({ type: "create" })}
                  className={buttonClass.teal}
                >
                  Create your first course
                </button>
              }
            >
              Courses you create appear here. They stay drafts until you publish
              them.
            </EmptyState>
          ) : visible.length === 0 ? (
            <EmptyState title="No matching courses">
              Try another search or status.
            </EmptyState>
          ) : (
            // Scrolls sideways on small screens, also with the keyboard.
            <div
              role="region"
              aria-labelledby="all-courses"
              tabIndex={0}
              className="relative overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
            >
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-slate-50 text-xs tracking-wider text-slate-500 uppercase">
                  <tr className="*:px-4 *:py-4 *:font-semibold *:first:pl-5 *:last:pr-5 sm:*:first:pl-7 sm:*:last:pr-7">
                    <th scope="col">Course title</th>
                    <th scope="col">Track</th>
                    <th scope="col">Lessons</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((course) => (
                    <tr
                      key={course.id}
                      className="border-t border-slate-200 *:px-4 *:py-4 *:first:pl-5 *:last:pr-5 sm:*:first:pl-7 sm:*:last:pr-7"
                    >
                      <th scope="row" className="font-normal">
                        <div className="flex items-center gap-3.5">
                          <span className="relative flex h-10 w-13 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent-soft text-xs font-bold text-accent-strong">
                            {initials(course.title)}
                            {course.thumbnailUrl && (
                              // eslint-disable-next-line @next/next/no-img-element -- admins can link to any site
                              <img
                                src={course.thumbnailUrl}
                                alt=""
                                loading="lazy"
                                className="absolute inset-0 size-full object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="line-clamp-2 max-w-xs font-semibold [overflow-wrap:anywhere] text-slate-900">
                              {course.title}
                            </span>
                            <span className="text-xs whitespace-nowrap text-slate-500">
                              Updated{" "}
                              {dateFormat.format(new Date(course.updatedAt))}
                            </span>
                          </span>
                        </div>
                      </th>
                      <td>
                        <span className="inline-block max-w-48 rounded-lg bg-accent-soft px-2.5 py-1 [overflow-wrap:anywhere] text-accent-strong">
                          {course.track}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">
                        {course.lessonCount}{" "}
                        {course.lessonCount === 1 ? "Lesson" : "Lessons"}
                      </td>
                      <td>
                        <StatusBadge status={course.status} />
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/admin/courses/${course.id}`}
                            aria-label={`Manage lessons of ${course.title}`}
                            className={buttonClass.smallOutline}
                          >
                            Manage Lessons
                          </Link>
                          <button
                            type="button"
                            aria-label={`Edit ${course.title}`}
                            onClick={() => setDialog({ type: "edit", course })}
                            className={buttonClass.smallBlue}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`${course.status === "published" ? "Unpublish" : "Publish"} ${course.title}`}
                            disabled={pending}
                            onClick={() => toggleStatus(course)}
                            className={`min-w-24 ${course.status === "published" ? buttonClass.smallOutline : buttonClass.smallTeal}`}
                          >
                            {course.status === "published"
                              ? "Unpublish"
                              : "Publish"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <FormDialog<keyof CourseInput>
        open={dialog?.type === "create" || edited !== null}
        title={edited ? "Edit course" : "Create new course"}
        submitLabel={edited ? "Save changes" : "Create course"}
        onSubmit={(input) => saveCourse(edited?.id ?? null, input)}
        onClose={() => setDialog(null)}
        extraAction={
          edited && (
            <button
              type="button"
              onClick={() => setDialog({ type: "delete", course: edited })}
              className={buttonClass.smallRed}
            >
              Delete course
            </button>
          )
        }
      >
        <CourseFields course={edited} tracks={tracks} />
      </FormDialog>

      <TrackManager
        open={dialog?.type === "tracks"}
        onClose={() => setDialog(null)}
        tracks={tracks}
        courses={courses}
      />

      <ConfirmDialog
        open={deleted !== null}
        title="Delete this course?"
        confirmLabel="Delete course"
        onConfirm={() => deleteCourse(deleted?.id ?? "")}
        onClose={() => setDialog(null)}
      >
        <strong className="text-slate-900">{deleted?.title}</strong>, its lessons
        and its enrollments will be deleted. This can&apos;t be undone. To hide
        the course from new students, unpublish it instead.
      </ConfirmDialog>
    </>
  );
}

function CourseFields({
  course,
  tracks,
}: {
  course: AdminCourse | null;
  tracks: Track[];
}) {
  return (
    <>
      <TextField
        name="title"
        label="Title"
        required
        data-autofocus
        maxLength={MAX_TITLE_LENGTH}
        defaultValue={course?.title}
      />
      <SelectField
        name="track"
        label="Track"
        hint={
          tracks.length === 0
            ? "There are no tracks yet. Close this and use Manage Tracks to add one."
            : undefined
        }
        required
        defaultValue={course?.track ?? ""}
      >
        <option value="" disabled>
          Choose a track
        </option>
        {tracks.map(({ id, name }) => (
          <option key={id}>{name}</option>
        ))}
      </SelectField>
      <TextAreaField
        name="description"
        label="Description"
        maxLength={MAX_DESCRIPTION_LENGTH}
        defaultValue={course?.description}
      />
      <TextField
        name="thumbnailUrl"
        label="Thumbnail link"
        hint="Optional. A link to an image."
        inputMode="url"
        autoComplete="off"
        placeholder="https://"
        defaultValue={course?.thumbnailUrl ?? ""}
      />
      <SelectField
        name="status"
        label="Status"
        defaultValue={course?.status ?? "draft"}
      >
        <option value="draft">Draft (hidden from students)</option>
        <option value="published">Published</option>
      </SelectField>
    </>
  );
}
