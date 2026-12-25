"use client";

import Link from "next/link";
import {
  useOptimistic,
  useState,
  useTransition,
  type MouseEvent,
} from "react";
import { QuestionFields } from "@/components/admin/QuestionFields";
import { QuizManager } from "@/components/admin/QuizManager";
import { StatusBadge } from "@/components/courses/StatusBadge";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormDialog, TextAreaField, TextField } from "@/components/ui/FormDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { runAction } from "@/components/ui/toast";
import {
  createLesson,
  deleteLesson,
  reorderLessons,
  updateLesson,
} from "@/lib/courses/actions";
import type {
  ActionResult,
  AdminQuizQuestion,
  CourseWithLessons,
  Lesson,
  LessonInput,
  QuizInput,
} from "@/lib/courses/types";
import {
  checkLesson,
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
} from "@/lib/courses/validation";

/** What was typed for a new lesson. Nothing is saved until both steps are done. */
interface Draft {
  lesson?: LessonInput;
  question?: QuizInput;
}

type OpenDialog =
  /** The two steps of a new lesson: its details, then its first question. */
  | { type: "add"; draft: Draft }
  | { type: "addQuiz"; draft: Draft & { lesson: LessonInput } }
  | { type: "edit" | "delete"; lesson: Lesson }
  /** Names a lesson that may only appear in the list a moment later. */
  | { type: "quiz"; lessonId: string }
  | null;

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
  const defaults = edited ?? (dialog?.type === "add" ? dialog.draft.lesson : null);
  const deleted = dialog?.type === "delete" ? dialog.lesson : null;
  const newLesson = dialog?.type === "add" ? dialog.draft : null;
  const newQuiz = dialog?.type === "addQuiz" ? dialog.draft : null;
  const quizLesson =
    (dialog?.type === "quiz" &&
      lessons.find(({ id }) => id === dialog.lessonId)) ||
    null;

  function questionsOf(lesson: Lesson | null) {
    return questions.filter(({ lessonId }) => lessonId === lesson?.id);
  }

  function quizLabel(lesson: Lesson) {
    const count = questionsOf(lesson).length;
    return count > 0 ? `Quiz: ${count}` : "Quiz";
  }

  /** Closes one dialog, unless its form has just opened the next one. */
  function closeDialog(...types: NonNullable<OpenDialog>["type"][]) {
    setDialog((current) =>
      current && types.includes(current.type) ? null : current,
    );
  }

  async function submitLesson(
    input: LessonInput,
  ): Promise<ActionResult<keyof LessonInput>> {
    if (edited) {
      return runAction(
        () => updateLesson(course.id, edited.id, input),
        "Lesson updated.",
      );
    }
    const { fieldErrors } = checkLesson(input);
    if (fieldErrors) return { ok: false, fieldErrors };
    setDialog({ type: "addQuiz", draft: { ...newLesson, lesson: input } });
    return { ok: true };
  }

  async function submitNewQuiz(
    question: QuizInput,
  ): Promise<ActionResult<keyof QuizInput>> {
    if (!newQuiz) return { ok: false };
    const result = await runAction(
      () => createLesson(course.id, newQuiz.lesson, question),
      "Lesson created with its first quiz question.",
    );
    // Shows the saved question, and offers to add more.
    if (result.ok) setDialog({ type: "quiz", lessonId: result.id });
    return result;
  }

  /** Goes back to the lesson details without losing what was typed. */
  function backToDetails(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (!form || !newQuiz) return;
    const question = Object.fromEntries(new FormData(form)) as QuizInput;
    setDialog({ type: "add", draft: { ...newQuiz, question } });
  }

  function move(index: number, offset: -1 | 1) {
    const reordered = [...lessons];
    const [lesson] = reordered.splice(index, 1);
    reordered.splice(index + offset, 0, lesson);

    setError(undefined);
    startTransition(async () => {
      setLessons(reordered);
      const result = await runAction(
        () =>
          reorderLessons(
            course.id,
            reordered.map(({ id }) => id),
          ),
        "Lesson order updated.",
      );
      if (!result.ok) setError(result.error);
    });
  }

  const addButton = (
    <button
      type="button"
      onClick={() => setDialog({ type: "add", draft: {} })}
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
        title={<span className="capitalize">{course.title}</span>}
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
            Add a lesson with a video link, a PDF link, or both, and a quiz.
          </EmptyState>
        ) : (
          <ol className="divide-y divide-slate-200">
            {lessons.map((lesson, index) => (
              <li
                key={lesson.id}
                className="flex items-start gap-3 p-5 sm:items-center sm:px-7"
              >
                <div className="flex min-w-0 flex-1 gap-4">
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
                <ActionMenu
                  label={`Actions for ${lesson.title}`}
                  items={[
                    {
                      label: "Manage Quiz",
                      icon: "quiz",
                      onSelect: () =>
                        setDialog({ type: "quiz", lessonId: lesson.id }),
                    },
                    {
                      label: "Edit",
                      icon: "edit",
                      onSelect: () => setDialog({ type: "edit", lesson }),
                    },
                    {
                      label: "Move Up",
                      icon: "up",
                      disabled: pending || index === 0,
                      onSelect: () => move(index, -1),
                    },
                    {
                      label: "Move Down",
                      icon: "down",
                      disabled: pending || index === lessons.length - 1,
                      onSelect: () => move(index, 1),
                    },
                    {
                      label: "Delete",
                      icon: "delete",
                      danger: true,
                      onSelect: () => setDialog({ type: "delete", lesson }),
                    },
                  ]}
                />
              </li>
            ))}
          </ol>
        )}
      </section>

      <FormDialog<keyof LessonInput>
        open={newLesson !== null || edited !== null}
        title={edited ? "Edit lesson" : "Add lesson: details"}
        submitLabel={edited ? "Save changes" : "Next: Add quiz"}
        onSubmit={submitLesson}
        onClose={() => closeDialog("add", "edit")}
      >
        <TextField
          name="title"
          label="Title"
          required
          data-autofocus
          maxLength={MAX_TITLE_LENGTH}
          defaultValue={defaults?.title}
        />
        <TextField
          name="videoUrl"
          label="Video link"
          hint="A YouTube link, or a link to a video file such as .mp4."
          inputMode="url"
          autoComplete="off"
          placeholder="https://www.youtube.com/watch?v="
          defaultValue={defaults?.videoUrl ?? ""}
        />
        <TextField
          name="pdfUrl"
          label="PDF link"
          inputMode="url"
          autoComplete="off"
          placeholder="https://"
          defaultValue={defaults?.pdfUrl ?? ""}
        />
        <TextField
          name="duration"
          label="Duration"
          hint="Minutes and seconds, like 12:30."
          autoComplete="off"
          defaultValue={defaults?.duration ?? ""}
        />
        <TextAreaField
          name="description"
          label="Description"
          maxLength={MAX_DESCRIPTION_LENGTH}
          defaultValue={defaults?.description}
        />
      </FormDialog>

      <FormDialog<keyof QuizInput>
        open={newQuiz !== null}
        title="Add lesson: quiz"
        submitLabel="Save lesson"
        onSubmit={submitNewQuiz}
        onClose={() => closeDialog("addQuiz")}
        extraAction={
          <button
            type="button"
            onClick={backToDetails}
            className={buttonClass.outline}
          >
            Back
          </button>
        }
      >
        <p className="text-sm leading-6 text-slate-500">
          Every new lesson needs a quiz.{" "}
          <strong className="font-semibold [overflow-wrap:anywhere] text-slate-900">
            {newQuiz?.lesson.title}
          </strong>{" "}
          is saved together with this first question. You can add more questions
          after that.
        </p>
        <QuestionFields defaults={newQuiz?.question} />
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
        onConfirm={() =>
          runAction(() => deleteLesson(deleted?.id ?? ""), "Lesson deleted.")
        }
        onClose={() => setDialog(null)}
      >
        <strong className="text-slate-900">{deleted?.title}</strong>, its quiz
        and the student progress in it will be deleted. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}
