"use client";

import { useActionState, type ReactNode } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { buttonClass, cardClass } from "@/components/ui/styles";
import { completeLesson } from "@/lib/courses/actions";

interface CompleteLessonProps {
  lessonId: string;
  completed: boolean;
  isLast: boolean;
  isPreview: boolean;
  /** Shown once the lesson is completed. */
  nextLink: ReactNode;
}

/** The card that completes a lesson without a quiz. */
export function CompleteLesson({
  lessonId,
  completed,
  isLast,
  isPreview,
  nextLink,
}: CompleteLessonProps) {
  const [state, action, pending] = useActionState(
    completeLesson.bind(null, lessonId),
    {},
  );

  return (
    <section
      aria-labelledby="complete-lesson"
      className={`${cardClass} p-5 sm:p-7`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div role="status" className="min-w-0 flex-1 basis-60">
          <h2 id="complete-lesson" className="text-lg font-bold text-slate-900">
            {completed ? "Lesson completed ✓" : "Finished this lesson?"}
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            {isPreview
              ? "This lesson has no quiz. Students complete it with a button here."
              : completed
                ? isLast
                  ? "This was the last lesson of the course."
                  : "The next lesson is unlocked."
                : isLast
                  ? "Mark it complete to finish the course."
                  : "Mark it complete to unlock the next lesson."}
          </p>
        </div>
        {completed
          ? nextLink
          : !isPreview && (
              <form action={action}>
                <button
                  type="submit"
                  disabled={pending}
                  className={buttonClass.teal}
                >
                  {pending ? "Saving…" : "Mark Lesson Complete"}
                </button>
              </form>
            )}
      </div>
      <div className={state.error && "mt-4"}>
        <ErrorMessage message={state.error} />
      </div>
    </section>
  );
}
