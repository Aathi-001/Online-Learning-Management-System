"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { submitQuiz } from "@/lib/courses/actions";
import { PASS_MARK } from "@/lib/courses/progress";
import type { QuizQuestion, QuizResult } from "@/lib/courses/types";

interface QuizCardProps {
  lessonId: string;
  questions: QuizQuestion[];
  completed: boolean;
  /** The best earlier attempt, in percent. */
  bestScore: number | null;
  /** Admins can look at the quiz, but not submit it. */
  isPreview: boolean;
  /** Shown once the lesson is completed. */
  nextLink: ReactNode;
}

/** What was submitted, kept together with the questions as they were then. */
interface Graded {
  questions: QuizQuestion[];
  chosen: Record<string, number>;
  result: QuizResult;
}

export function QuizCard({
  lessonId,
  questions,
  completed,
  bestScore,
  isPreview,
  nextLink,
}: QuizCardProps) {
  const resultRef = useRef<HTMLDivElement>(null);
  const [graded, setGraded] = useState<Graded | null>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  // Brings the score into view, and has it read out by screen readers.
  useEffect(() => {
    if (graded) resultRef.current?.focus();
  }, [graded]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const chosen = Object.fromEntries(
      questions.map(({ id }) => [id, Number(form.get(id))]),
    );
    setError(undefined);
    startTransition(async () => {
      const response = await submitQuiz(lessonId, chosen);
      if (response.error !== undefined) setError(response.error);
      else setGraded({ questions, chosen, result: response.result });
    });
  }

  const shown = graded?.questions ?? questions;

  return (
    <section aria-labelledby="quiz" className={`${cardClass} p-5 sm:p-7`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="quiz" className="text-lg font-bold text-slate-900">
            Lesson Quiz
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {shown.length} {shown.length === 1 ? "question" : "questions"} · Pass
            mark: {PASS_MARK}%
          </p>
        </div>
        {!graded && bestScore !== null && (
          <p
            className={`rounded-full px-3 py-1 text-sm font-semibold ${
              completed
                ? "bg-teal-brand-soft text-teal-brand-strong"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            Best score: {bestScore}%
          </p>
        )}
      </div>

      {graded && (
        <ResultBanner ref={resultRef} result={graded.result}>
          {completed && nextLink}
          <button
            type="button"
            onClick={() => setGraded(null)}
            className={
              graded.result.passed ? buttonClass.outline : buttonClass.blue
            }
          >
            {graded.result.passed ? "Retake Quiz" : "Try Again"}
          </button>
        </ResultBanner>
      )}

      {/* The key empties the form for another attempt. */}
      <form key={graded ? "graded" : "open"} onSubmit={submit}>
        <ol className="mt-6 space-y-8">
          {shown.map((question, index) => (
            <Question
              key={question.id}
              question={question}
              number={index + 1}
              chosen={graded?.chosen[question.id]}
              answer={graded?.result.answers.find(
                ({ id }) => id === question.id,
              )}
              disabled={isPreview || pending || graded !== null}
            />
          ))}
        </ol>
        <div className={error && "mt-6"}>
          <ErrorMessage message={error} />
        </div>
        {isPreview ? (
          <p className="mt-6 text-sm text-slate-500">
            Students answer the quiz here. The answers are under Manage Quiz.
          </p>
        ) : (
          !graded && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={pending}
                className={buttonClass.blue}
              >
                {pending ? "Checking…" : "Submit Answers"}
              </button>
              {completed && nextLink}
            </div>
          )
        )}
      </form>
    </section>
  );
}

function ResultBanner({
  ref,
  result: { score, total, passed },
  children,
}: {
  ref: React.Ref<HTMLDivElement>;
  result: QuizResult;
  children: ReactNode;
}) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      className={`mt-5 scroll-mt-6 rounded-xl border p-4 outline-none sm:p-5 ${
        passed
          ? "border-teal-brand/20 bg-teal-brand-soft"
          : "border-amber-300 bg-amber-50"
      }`}
    >
      <p
        className={`text-lg font-bold ${passed ? "text-teal-brand-strong" : "text-amber-800"}`}
      >
        {passed ? "Quiz passed" : "Not passed yet"} ·{" "}
        {Math.round((score / total) * 100)}%
      </p>
      <p className="mt-1 text-sm leading-6 text-slate-700">
        {score} of {total} correct.{" "}
        {passed
          ? "This lesson is complete."
          : `You need ${PASS_MARK}% to complete this lesson. Read the explanations below and try again.`}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">{children}</div>
    </div>
  );
}

interface QuestionProps {
  question: QuizQuestion;
  number: number;
  /** The submitted option. Only set, like `answer`, after grading. */
  chosen?: number;
  answer?: QuizResult["answers"][number];
  disabled: boolean;
}

function Question({
  question: { id, question, options },
  number,
  chosen,
  answer,
  disabled,
}: QuestionProps) {
  const isRight = answer && chosen === answer.correctIndex;

  return (
    <li>
      <fieldset disabled={disabled} className="min-w-0">
        <legend className="font-semibold [overflow-wrap:anywhere] whitespace-pre-line text-slate-900">
          {number}. {question}
        </legend>
        <div className="mt-3 space-y-2.5">
          {options.map((option, index) => {
            const correct = index === answer?.correctIndex;
            const wrong = answer && !correct && index === chosen;
            return (
              <label
                key={index}
                className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                  correct
                    ? "border-teal-brand bg-teal-brand-soft font-medium text-teal-brand-strong"
                    : wrong
                      ? "border-red-300 bg-red-50 text-red-800"
                      : answer
                        ? "border-slate-200 text-slate-500"
                        : "border-slate-200 has-checked:border-accent has-checked:bg-accent-soft has-enabled:cursor-pointer has-enabled:hover:border-accent"
                }`}
              >
                <input
                  type="radio"
                  name={id}
                  value={index}
                  required
                  defaultChecked={index === chosen}
                  className="size-4 shrink-0 accent-accent"
                />
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {option}
                </span>
                {(correct || wrong) && (
                  <span className="shrink-0 text-xs font-semibold">
                    {correct ? "Correct ✓" : "Your answer ✗"}
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      {answer && (
        <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6">
          <p
            className={`font-semibold ${isRight ? "text-teal-brand-strong" : "text-red-800"}`}
          >
            {isRight ? "You got this right." : "Your answer was wrong."}
          </p>
          {answer.explanation && (
            <p className="[overflow-wrap:anywhere] whitespace-pre-line text-slate-600">
              {answer.explanation}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
