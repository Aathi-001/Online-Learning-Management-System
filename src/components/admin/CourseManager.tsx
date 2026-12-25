"use client";

import { useState, useTransition } from "react";
import { CellLabel, tableClass } from "@/components/admin/AdminTable";
import {
  TableToolbar,
  useTableFilters,
} from "@/components/admin/TableToolbar";
import { TrackBadge } from "@/components/admin/TrackBadge";
import { TrackManager } from "@/components/admin/TrackManager";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { StatusBadge } from "@/components/courses/StatusBadge";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import {
  FormDialog,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormDialog";
import { paginate, Pagination } from "@/components/ui/Pagination";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { runAction } from "@/components/ui/toast";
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

const STATUS_FILTERS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

type OpenDialog =
  | { type: "create" | "tracks" }
  | { type: "edit" | "delete"; course: AdminCourse }
  | null;

interface CourseManagerProps {
  courses: AdminCourse[];
  tracks: Track[];
}

export function CourseManager({ courses, tracks }: CourseManagerProps) {
  const trackNames = tracks.map(({ name }) => name);
  const filters = useTableFilters(trackNames);
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const visible = courses.filter(
    (course) =>
      (!filters.track || course.track === filters.track) &&
      (!filters.status || course.status === filters.status) &&
      filters.matchesSearch(`${course.title} ${course.track}`),
  );
  const { rows, ...pages } = paginate(
    visible,
    filters.page,
    filters.pageSize,
  );
  const edited = dialog?.type === "edit" ? dialog.course : null;
  const deleted = dialog?.type === "delete" ? dialog.course : null;

  function toggleStatus(course: AdminCourse) {
    setError(undefined);
    startTransition(async () => {
      const publish = course.status !== "published";
      const result = await runAction(
        () => setCourseStatus(course.id, publish ? "published" : "draft"),
        publish ? "Course published." : "Course unpublished.",
      );
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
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

      <section
        aria-labelledby="all-courses"
        className={`${cardClass} mt-4 overflow-hidden`}
      >
        <TableToolbar
          title="All Courses"
          titleId="all-courses"
          count={`${courses.length} total`}
          searchLabel="Search courses"
          searchPlaceholder="Search courses…"
          tracks={trackNames}
          statuses={STATUS_FILTERS}
          filters={filters}
        />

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
              Try another search, track or status.
            </EmptyState>
          ) : (
            <>
              <table className={tableClass.table}>
                <thead className={tableClass.head}>
                  <tr className={tableClass.headRow}>
                    <th scope="col">Course title</th>
                    <th scope="col">Track</th>
                    <th scope="col">Lessons</th>
                    <th scope="col">Enrolled</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className={tableClass.body}>
                  {rows.map((course) => (
                    <tr
                      key={course.id}
                      className={`grid-cols-2 sm:grid-cols-4 ${tableClass.row}`}
                    >
                      <th scope="row" className="col-span-full font-normal">
                        <div className={tableClass.title}>
                          <CourseThumbnail course={course} />
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold capitalize [overflow-wrap:anywhere] text-slate-900 xl:max-w-xs">
                              {course.title}
                            </span>
                            <span className="text-xs whitespace-nowrap text-slate-500">
                              Updated{" "}
                              {dateFormat.format(new Date(course.updatedAt))}
                            </span>
                          </span>
                        </div>
                      </th>
                      <td className="min-w-0">
                        <CellLabel>Track</CellLabel>
                        <TrackBadge track={course.track} tracks={trackNames} />
                      </td>
                      <td className="whitespace-nowrap">
                        <CellLabel>Lessons</CellLabel>
                        {course.lessonCount}{" "}
                        {course.lessonCount === 1 ? "Lesson" : "Lessons"}
                      </td>
                      <td className="whitespace-nowrap">
                        <CellLabel>Enrolled</CellLabel>
                        {course.enrolledCount}{" "}
                        {course.enrolledCount === 1 ? "student" : "students"}
                      </td>
                      <td>
                        <CellLabel>Status</CellLabel>
                        <StatusBadge status={course.status} />
                      </td>
                      <td className={tableClass.action}>
                        <ActionMenu
                          label={`Actions for ${course.title}`}
                          items={[
                            {
                              label: "Manage Lessons",
                              icon: "lessons",
                              href: `/admin/courses/${course.id}`,
                            },
                            {
                              label: "Edit",
                              icon: "edit",
                              onSelect: () => setDialog({ type: "edit", course }),
                            },
                            course.status === "published"
                              ? {
                                  label: "Unpublish",
                                  icon: "unpublish",
                                  disabled: pending,
                                  onSelect: () => toggleStatus(course),
                                }
                              : {
                                  label: "Publish",
                                  icon: "publish",
                                  disabled: pending,
                                  onSelect: () => toggleStatus(course),
                                },
                            {
                              label: "Delete",
                              icon: "delete",
                              danger: true,
                              onSelect: () =>
                                setDialog({ type: "delete", course }),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination
                pages={pages}
                noun="courses"
                onChange={filters.setPage}
                pageSize={filters.pageSize}
                onPageSizeChange={filters.setPageSize}
              />
            </>
          )}
        </div>
      </section>

      <FormDialog<keyof CourseInput>
        open={dialog?.type === "create" || edited !== null}
        title={edited ? "Edit course" : "Create new course"}
        submitLabel={edited ? "Save changes" : "Create course"}
        onSubmit={(input) =>
          runAction(
            () => saveCourse(edited?.id ?? null, input),
            edited ? "Course updated." : "Course created.",
          )
        }
        onClose={() => setDialog(null)}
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
        onConfirm={() =>
          runAction(() => deleteCourse(deleted?.id ?? ""), "Course deleted.")
        }
        onClose={() => setDialog(null)}
      >
        <strong className="text-slate-900 capitalize">{deleted?.title}</strong>, its lessons
        and quizzes, and all enrollments and student progress in it will be
        deleted. This can&apos;t be undone. To hide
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
        placeholder="Choose a track"
        defaultValue={course?.track}
        options={tracks.map(({ name }) => ({ value: name, label: name }))}
      />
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
        options={[
          { value: "draft", label: "Draft (hidden from students)" },
          { value: "published", label: "Published" },
        ]}
      />
    </>
  );
}
