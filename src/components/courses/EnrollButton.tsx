"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { buttonClass } from "@/components/ui/styles";
import { runAction } from "@/components/ui/toast";
import { enroll } from "@/lib/courses/actions";

interface EnrollButtonProps {
  courseId: string;
  courseTitle: string;
}

export function EnrollButton({ courseId, courseTitle }: EnrollButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function start() {
    setError(undefined);
    startTransition(async () => {
      const result = await runAction(
        () => enroll(courseId),
        "You are enrolled in this course.",
      );
      if (result.ok) startTransition(() => router.push(`/courses/${courseId}`));
      else setError(result.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={start}
        aria-label={`Enroll now in ${courseTitle}`}
        disabled={pending}
        className={`w-full ${buttonClass.tealSoft}`}
      >
        {pending ? "Enrolling…" : "Enroll Now"}
      </button>
      <div className={error && "mt-3"}>
        <ErrorMessage message={error} />
      </div>
    </div>
  );
}
