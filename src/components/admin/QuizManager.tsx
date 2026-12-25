"use client";

import { useState } from "react";
import { LETTERS, QuestionFields } from "@/components/admin/QuestionFields";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { FormDialog } from "@/components/ui/FormDialog";
import { Modal } from "@/components/ui/Modal";
import { buttonClass } from "@/components/ui/styles";
import { runAction } from "@/components/ui/toast";
import { deleteQuizQuestion, saveQuizQuestion } from "@/lib/courses/actions";
import { PASS_MARK } from "@/lib/courses/progress";
import type {
  AdminQuizQuestion,
  Lesson,
  QuizInput,
} from "@/lib/courses/types";

/** The question as the form holds it. */
function toInput(question: AdminQuizQuestion): QuizInput {
  const [option0, option1, option2, option3] = question.options;
  return {
    question: question.question,
    option0,
    option1,
    option2,
    option3,
    correctIndex: question.correctIndex.toString(),
    explanation: question.explanation,
  };
}

/** What is open on top of the list. */
type Step =
  | { type: "add" }
  | { type: "edit" | "delete"; question: AdminQuizQuestion }
  | null;

interface QuizManagerProps {
  /** The lesson whose quiz is open, or null when the dialog is closed. */
  lesson: Lesson | null;
  questions: AdminQuizQuestion[];
  onClose: () => void;
}

/**
 * The dialog that manages the quiz of one lesson. The question form and the
 * delete confirmation take the place of the list, and lead back to it.
 */
export function QuizManager({ lesson, questions, onClose }: QuizManagerProps) {
  const [step, setStep] = useState<Step>(null);
  // The questions that were opened or closed by hand. At first, only question 1
  // is open.
  const [toggled, setToggled] = useState<Partial<Record<string, boolean>>>({});
  const edited = step?.type === "edit" ? step.question : null;
  const deleted = step?.type === "delete" ? step.question : null;
  const backToList = () => setStep(null);

  function close() {
    setToggled({});
    onClose();
  }

  return (
    <>
      <Modal
        open={lesson !== null && step === null}
        title="Manage quiz"
        onClose={close}
      >
        <p className="mt-1 text-sm leading-6 [overflow-wrap:anywhere] text-slate-500">
          {lesson?.title}
        </p>
        {questions.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center text-sm leading-6 text-slate-500">
            No questions yet. Until you add one, students complete this lesson
            with a button.
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Students need {PASS_MARK}% to pass and unlock the next lesson.
            </p>
            <ol className="mt-5 space-y-3">
              {questions.map((question, index) => (
                <li key={question.id}>
                  <details
                    open={toggled[question.id] ?? index === 0}
                    onToggle={({ currentTarget: { open } }) =>
                      setToggled((current) => ({
                        ...current,
                        [question.id]: open,
                      }))
                    }
                    className="group rounded-xl border border-slate-200"
                  >
                    <summary className="flex list-none items-start gap-3 rounded-xl p-4 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-accent-strong">
                          Question {index + 1}
                        </span>
                        <span className="mt-0.5 line-clamp-1 font-semibold [overflow-wrap:anywhere] text-slate-900 group-open:line-clamp-none group-open:whitespace-pre-line">
                          {question.question}
                        </span>
                      </span>
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-1 size-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                      >
                        <path d="m4 6 4 4 4-4" />
                      </svg>
                    </summary>
                    <QuestionDetails
                      question={question}
                      number={index + 1}
                      isOnly={questions.length === 1}
                      onEdit={() => setStep({ type: "edit", question })}
                      onDelete={() => setStep({ type: "delete", question })}
                    />
                  </details>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={close}
            className={buttonClass.outline}
          >
            Done
          </button>
          <button
            type="button"
            onClick={() => setStep({ type: "add" })}
            className={buttonClass.teal}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
            Add Question
          </button>
        </div>
      </Modal>

      <FormDialog<keyof QuizInput>
        open={step?.type === "add" || edited !== null}
        title={edited ? "Edit question" : "Add question"}
        submitLabel={edited ? "Save changes" : "Add question"}
        onSubmit={(input) =>
          runAction(
            () => saveQuizQuestion(lesson?.id ?? "", edited?.id ?? null, input),
            edited ? "Quiz question updated." : "Quiz question added.",
          )
        }
        onClose={backToList}
      >
        <QuestionFields defaults={edited ? toInput(edited) : undefined} />
      </FormDialog>

      <ConfirmDialog
        open={deleted !== null}
        title="Delete this question?"
        confirmLabel="Delete question"
        onConfirm={() =>
          runAction(
            () => deleteQuizQuestion(deleted?.id ?? ""),
            "Quiz question deleted.",
          )
        }
        onClose={backToList}
      >
        <strong className="text-slate-900">{deleted?.question}</strong> will be
        deleted. This can&apos;t be undone. Results that students already have
        stay as they are.
      </ConfirmDialog>
    </>
  );
}

function QuestionDetails({
  question,
  number,
  isOnly,
  onEdit,
  onDelete,
}: {
  question: AdminQuizQuestion;
  number: number;
  /** The last question of a quiz can't be deleted. */
  isOnly: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="px-4 pb-4">
      <ul className="space-y-1.5 text-sm">
        {question.options.map((option, index) => {
          const correct = index === question.correctIndex;
          return (
            <li
              key={index}
              className={`flex gap-2.5 rounded-lg px-3 py-2 ${
                correct
                  ? "bg-teal-brand-soft font-medium text-teal-brand-strong"
                  : "bg-slate-50"
              }`}
            >
              <span className="font-semibold">{LETTERS[index]}</span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {option}
              </span>
              {correct && <span className="shrink-0">Correct ✓</span>}
            </li>
          );
        })}
      </ul>
      {question.explanation && (
        <p className="mt-3 text-sm leading-6 [overflow-wrap:anywhere] whitespace-pre-line text-slate-500">
          {question.explanation}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label={`Edit question ${number}`}
          onClick={onEdit}
          className={buttonClass.smallBlue}
        >
          Edit
        </button>
        {isOnly ? (
          <p className="text-sm text-slate-500">
            To delete this question, add another one first.
          </p>
        ) : (
          <button
            type="button"
            aria-label={`Delete question ${number}`}
            onClick={onDelete}
            className={buttonClass.smallRed}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
