"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  FormDialog,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui/FormDialog";
import { Modal } from "@/components/ui/Modal";
import { buttonClass } from "@/components/ui/styles";
import { deleteQuizQuestion, saveQuizQuestion } from "@/lib/courses/actions";
import { PASS_MARK } from "@/lib/courses/progress";
import type {
  AdminQuizQuestion,
  Lesson,
  QuizInput,
} from "@/lib/courses/types";
import {
  MAX_EXPLANATION_LENGTH,
  MAX_OPTION_LENGTH,
  MAX_QUESTION_LENGTH,
} from "@/lib/courses/validation";

const LETTERS = ["A", "B", "C", "D"] as const;
const OPTION_FIELDS = ["option0", "option1", "option2", "option3"] as const;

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
  const edited = step?.type === "edit" ? step.question : null;
  const deleted = step?.type === "delete" ? step.question : null;
  const backToList = () => setStep(null);

  return (
    <>
      <Modal
        open={lesson !== null && step === null}
        title="Manage quiz"
        onClose={onClose}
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
            <ol className="mt-5 space-y-4">
              {questions.map((question, index) => (
                <li
                  key={question.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <h2 className="font-semibold [overflow-wrap:anywhere] whitespace-pre-line text-slate-900">
                    {index + 1}. {question.question}
                  </h2>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {question.options.map((option, optionIndex) => {
                      const correct = optionIndex === question.correctIndex;
                      return (
                        <li
                          key={optionIndex}
                          className={`flex gap-2.5 rounded-lg px-3 py-2 ${
                            correct
                              ? "bg-teal-brand-soft font-medium text-teal-brand-strong"
                              : "bg-slate-50"
                          }`}
                        >
                          <span className="font-semibold">
                            {LETTERS[optionIndex]}
                          </span>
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
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-label={`Edit question ${index + 1}`}
                      onClick={() => setStep({ type: "edit", question })}
                      className={buttonClass.smallBlue}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete question ${index + 1}`}
                      onClick={() => setStep({ type: "delete", question })}
                      className={buttonClass.smallRed}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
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
          saveQuizQuestion(lesson?.id ?? "", edited?.id ?? null, input)
        }
        onClose={backToList}
      >
        <TextAreaField
          name="question"
          label="Question"
          required
          data-autofocus
          rows={2}
          maxLength={MAX_QUESTION_LENGTH}
          defaultValue={edited?.question}
        />
        {OPTION_FIELDS.map((name, index) => (
          <TextField
            key={name}
            name={name}
            label={`Option ${LETTERS[index]}`}
            required
            autoComplete="off"
            maxLength={MAX_OPTION_LENGTH}
            defaultValue={edited?.options[index]}
          />
        ))}
        <SelectField
          name="correctIndex"
          label="Correct option"
          required
          defaultValue={edited?.correctIndex ?? ""}
        >
          <option value="" disabled>
            Choose the correct option
          </option>
          {LETTERS.map((letter, index) => (
            <option key={letter} value={index}>
              Option {letter}
            </option>
          ))}
        </SelectField>
        <TextAreaField
          name="explanation"
          label="Explanation"
          hint="Optional. Students see it after they submit their answers."
          rows={3}
          maxLength={MAX_EXPLANATION_LENGTH}
          defaultValue={edited?.explanation}
        />
      </FormDialog>

      <ConfirmDialog
        open={deleted !== null}
        title="Delete this question?"
        confirmLabel="Delete question"
        onConfirm={() => deleteQuizQuestion(deleted?.id ?? "")}
        onClose={backToList}
      >
        <strong className="text-slate-900">{deleted?.question}</strong> will be
        deleted. This can&apos;t be undone. Results that students already have
        stay as they are.
      </ConfirmDialog>
    </>
  );
}
