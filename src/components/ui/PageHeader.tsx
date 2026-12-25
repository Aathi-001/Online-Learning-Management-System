import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description: ReactNode;
  children?: ReactNode;
}

/** The page title, with its buttons or filters on the right. */
export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <div className="min-w-0">
        <h1 className="text-3xl font-bold tracking-tight break-words text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-1.5 text-slate-500">{description}</p>
      </div>
      {children}
    </div>
  );
}
