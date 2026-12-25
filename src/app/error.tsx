"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClass, cardClass } from "@/components/ui/styles";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

/** Shown when a page can't load. The cause is in the server log. */
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={cardClass}>
      <EmptyState
        title="This page couldn't load"
        action={
          <button
            type="button"
            onClick={() => retry()}
            className={buttonClass.blue}
          >
            Try again
          </button>
        }
      >
        Something went wrong while loading the data. Please try again in a
        moment.
      </EmptyState>
    </div>
  );
}
