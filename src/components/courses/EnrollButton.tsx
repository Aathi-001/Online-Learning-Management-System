"use client";

import { useActionState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { buttonClass } from "@/components/ui/styles";
import { enroll } from "@/lib/courses/actions";

interface EnrollButtonProps {
  courseId: string;
  courseTitle: string;
}

export function EnrollButton({ courseId, courseTitle }: EnrollButtonProps) {
  const [state, action, pending] = useActionState(
    enroll.bind(null, courseId),
    {},
  );
  return (
    <form action={action}>
      <button
        type="submit"
        aria-label={`Enroll now in ${courseTitle}`}
        disabled={pending}
        className={`w-full ${buttonClass.tealSoft}`}
      >
        {pending ? "Enrolling…" : "Enroll Now"}
      </button>
      <div className={state.error && "mt-3"}>
        <ErrorMessage message={state.error} />
      </div>
    </form>
  );
}
