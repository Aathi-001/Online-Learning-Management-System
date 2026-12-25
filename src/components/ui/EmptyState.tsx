import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="px-6 py-14 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.750"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M12 6.500C9.800 5 6.500 4.500 2.500 4.500v14c4 0 7.300.5 9.500 2 2.200-1.500 5.500-2 9.500-2v-14c-4 0-7.300.5-9.500 2Zm0 0v14" />
        </svg>
      </span>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
        {children}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
