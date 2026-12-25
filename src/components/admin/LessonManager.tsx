"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { QuizManager } from "@/components/admin/QuizManager";
import { StatusBadge } from "@/components/courses/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormDialog, TextAreaField, TextField } from "@/components/ui/FormDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { deleteLesson, reorderLessons, saveLesson } from "@/lib/courses/actions";
import type {
  AdminQuizQuestion,
  CourseWithLessons,
  Lesson,
  LessonInput,
} from "@/lib/courses/types";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from "@/lib/courses/validation";

type OpenDialog =
  | { type: "add" }
  | { type: "edit" | "delete" | "quiz"; lesson: Lesson }
  | null;

function MoveButton({
  direction,
  lesson,
  disabled,
  onClick,
}: {
  direction: "up" | "down";
  lesson: Lesson;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={`Move ${lesson.title} ${direction}`}
      // Not `disabled`, which would drop the keyboard focus after each move.
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="flex size-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-white"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`size-4 ${direction === "down" ? "rotate-180" : ""}`}
      >
        <path
          d="M8 13V3M3.500 7.500 8 3l4.500 4.500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.750"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function ContentTag({ label, present }: { label: string; present: boolean }) {
  return (
    <span
      className={`rounded-md px-2 py-0.5 text-xs font-medium ${
        present
          ? "bg-accent-soft text-accent-strong"
          : "bg-slate-100 text-slate-500"
      }`}
    >
      {present ? label : `No ${label}`}
    </span>
  );
}

interface LessonManagerProps {
  course: CourseWithLessons;
  /** The quiz questions of all lessons, in order. */
  questions: AdminQuizQuestion[];
}

export function LessonManager({ course, questions }: LessonManagerProps) {
  const [dialog, setDialog] = useState<OpenDialog>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  // Shows the new order at once, and goes back to the saved one on failure.
  const [lessons, setLessons] = useOptimistic(course.lessons);
  const edited = dialog?.type === "edit" ? dialog.lesson : null;
  const deleted = dialog?.type === "delete" ? dialog.lesson : null;
  const quizLesson = dialog?.type === "quiz" ? dialog.lesson : null;

  function questionsOf(lesson: Lesson | null) {
    return questions.filter(({ lessonId }) => lessonId === lesson?.id);
  }

  function quizLabel(lesson: Lesson) {
    const count = questionsOf(lesson).length;
    return count > 0 ? `Quiz: ${count}` : "Quiz";
  }

  function move(index: number, offset: -1 | 1) {
    const reordered = [...lessons];
    const [lesson] = reordered.splice(index, 1);
    reordered.splice(index + offset, 0, lesson);

    setError(undefined);
    startTransition(async () => {
      setLessons(reordered);
      const result = await reorderLessons(
        course.id,
        reordered.map(({ id }) => id),
      );
      if (!result.ok) setError(result.error);
    });
  }

  const addButton = (
    <button
      type="button"
      onClick={() => setDialog({ type: "add" })}
      className={buttonClass.teal}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        +
      </span>
      Add Lesson
    </button>
  );

  return (
    <>
      <PageHeader
        title={course.title}
        description={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {course.track}
            <StatusBadge status={course.status} />
          </span>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Link href={`/courses/${course.id}`} className={buttonClass.outline}>
            Preview
          </Link>
          {addButton}
        </div>
      </PageHeader>

      <section
        aria-labelledby="lessons"
        className={`${cardClass} mt-8 overflow-hidden`}
      >
        <h2
          id="lessons"
          className="border-b border-slate-200 p-5 text-lg font-bold text-slate-900 sm:px-7"
        >
          Lessons ({lessons.length})
        </h2>
        <div className={error && "px-5 pt-4 sm:px-7"}>
          <ErrorMessage message={error} />
        </div>
        {lessons.length === 0 ? (
          <EmptyState title="No lessons yet">
            Add a lesson with a video link, a PDF link, or both.
          </EmptyState>
        ) : (
          <ol className="divide-y divide-slate-200">
            {lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                className="flex flex-wrap items-center gap-x-6 gap-y-4 p-5 sm:px-7"
              >
                <div className="flex min-w-0 flex-1 basis-72 gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-600">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-semibold [overflow-wrap:anywhere] text-slate-900">
                      {lesson.title}
                    </h3>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                      {lesson.duration}
                      <ContentTag
                        label="Video"
                        present={lesson.videoUrl !== null}
                      />
                      <ContentTag label="PDF" present={lesson.pdfUrl !== null} />
                      <ContentTag
                        label={quizLabel(lesson)}
                        present={questionsOf(lesson).length > 0}
                      />
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <MoveButton
                    direction="up"
                    lesson={lesson}
                    disabled={pending || index === 0}
                    onClick={() => move(index, -1)}
                  />
                  <MoveButton
                    direction="down"
                    lesson={lesson}
                    disabled={pending || index === lessons.length - 1}
                    onClick={() => move(index, 1)}
                  />
                  <button
                    type="button"
                    aria-label={`Manage quiz of ${lesson.title}`}
                    onClick={() => setDialog({ type: "quiz", lesson })}
                    className={buttonClass.smallTeal}
                  >
                    Manage Quiz
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit ${lesson.title}`}
                    onClick={() => setDialog({ type: "edit", lesson })}
                    className={buttonClass.smallBlue}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${lesson.title}`}
                    onClick={() => setDialog({ type: "delete", lesson })}
                    className={buttonClass.smallRed}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <FormDialog<keyof LessonInput>
        open={dialog?.type === "add" || edited !== null}
        title={edited ? "Edit lesson" : "Add lesson"}
        submitLabel={edited ? "Save changes" : "Add lesson"}
        onSubmit={(input) => saveLesson(course.id, edited?.id ?? null, input)}
        onClose={() => setDialog(null)}
      >
        <TextField
          name="title"
          label="Title"
          required
          data-autofocus
          maxLength={MAX_TITLE_LENGTH}
          defaultValue={edited?.title}
        />
        <TextField
          name="videoUrl"
          label="Video link"
          hint="A YouTube link, or a link to a video file such as .mp4."
          inputMode="url"
          autoComplete="off"
          placeholder="https://www.youtube.com/watch?v="
          defaultValue={edited?.videoUrl ?? ""}
        />
        <TextField
          name="pdfUrl"
          label="PDF link"
          inputMode="url"
          autoComplete="off"
          placeholder="https://"
          defaultValue={edited?.pdfUrl ?? ""}
        />
        <TextField
          name="duration"
          label="Duration"
          hint="Minutes and seconds, like 12:30."
          autoComplete="off"
          defaultValue={edited?.duration ?? ""}
        />
        <TextAreaField
          name="description"
          label="Description"
          maxLength={MAX_DESCRIPTION_LENGTH}
          defaultValue={edited?.description}
        />
      </FormDialog>

      <QuizManager
        lesson={quizLesson}
        questions={questionsOf(quizLesson)}
        onClose={() => setDialog(null)}
      />

      <ConfirmDialog
        open={deleted !== null}
        title="Delete this lesson?"
        confirmLabel="Delete lesson"
        onConfirm={() => deleteLesson(deleted?.id ?? "")}
        onClose={() => setDialog(null)}
      >
        <strong className="text-slate-900">{deleted?.title}</strong>, its quiz
        and the student progress in it will be deleted. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}
