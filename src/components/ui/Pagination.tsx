"use client";

import type { MouseEvent, ReactNode } from "react";
import { Select } from "@/components/ui/Select";

export const PAGE_SIZES = [10, 20, 50];

/** The rows of one page. A page past the end becomes the last page. */
export function paginate<Item>(
  items: Item[],
  page: number,
  pageSize: number,
) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * pageSize;
  return {
    page: current,
    pageCount,
    rows: items.slice(start, start + pageSize),
    first: start + 1,
    last: Math.min(start + pageSize, items.length),
    total: items.length,
  };
}

/** Three pages around the current one, plus the first and last. Null is a gap. */
function pageNumbers(page: number, pageCount: number): (number | null)[] {
  const start = Math.max(1, Math.min(page - 1, pageCount - 2));
  const end = Math.min(pageCount, start + 2);
  const pages: (number | null)[] = [];
  if (start > 1) pages.push(1);
  // A gap of one page shows that page instead.
  if (start > 2) pages.push(start === 3 ? 2 : null);
  for (let number = start; number <= end; number++) pages.push(number);
  if (end < pageCount - 1) pages.push(end === pageCount - 2 ? end + 1 : null);
  if (end < pageCount) pages.push(pageCount);
  return pages;
}

function PageButton({
  current,
  unavailable,
  label,
  onClick,
  children,
}: {
  current?: boolean;
  unavailable?: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  function handleClick(event: MouseEvent<HTMLElement>) {
    if (current || unavailable) return;
    onClick();
    // Shows the start of the new page when the list is taller than the screen.
    const table = event.currentTarget.closest("section");
    if (table && table.getBoundingClientRect().top < 0) {
      table.scrollIntoView();
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-current={current ? "page" : undefined}
      // Not `disabled`, which would drop the keyboard focus on the last page.
      aria-disabled={unavailable}
      onClick={handleClick}
      className={`min-h-10 min-w-9 rounded-lg border px-2 text-sm font-medium whitespace-nowrap sm:min-w-10 sm:px-2.5 ${
        current
          ? "border-accent bg-accent text-white"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 aria-disabled:bg-white aria-disabled:text-slate-400"
      }`}
    >
      {children}
    </button>
  );
}

interface PaginationProps {
  /** The result of `paginate`. */
  pages: Omit<ReturnType<typeof paginate>, "rows">;
  /** What is listed, such as "students". */
  noun: string;
  onChange: (page: number) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  pages,
  noun,
  onChange,
  pageSize,
  onPageSizeChange,
}: PaginationProps) {
  const { page, pageCount, first, last, total } = pages;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-slate-200 px-5 py-4 sm:px-7">
      <div className="flex items-center gap-3 text-sm text-slate-500">
        <span aria-hidden="true">Rows per page</span>
        <Select
          aria-label="Rows per page"
          value={pageSize.toString()}
          onChange={(size) => onPageSizeChange(Number(size))}
          options={PAGE_SIZES.map((size) => ({
            value: size.toString(),
            label: size.toString(),
          }))}
          className="h-10 w-22"
        />
        {/* Tells screen reader users what a search or filter has found. */}
        <p role="status" className="sr-only">
          Showing {first}–{last} of {total} {noun}
        </p>
      </div>
      <nav aria-label={`Pages of ${noun}`} className="flex flex-wrap gap-1 sm:gap-1.5">
        <PageButton
          label="Previous page"
          unavailable={page === 1}
          onClick={() => onChange(page - 1)}
        >
          <span aria-hidden="true" className="hidden sm:inline">
            ←{" "}
          </span>
          Prev
        </PageButton>
        {pageNumbers(page, pageCount).map((number, index) =>
          number === null ? (
            <span
              key={`gap-${index}`}
              className="flex min-w-5 items-center justify-center text-slate-500"
            >
              …
            </span>
          ) : (
            <PageButton
              key={number}
              label={`Page ${number}`}
              current={number === page}
              onClick={() => onChange(number)}
            >
              {number}
            </PageButton>
          ),
        )}
        <PageButton
          label="Next page"
          unavailable={page === pageCount}
          onClick={() => onChange(page + 1)}
        >
          Next
          <span aria-hidden="true" className="hidden sm:inline">
            {" "}
            →
          </span>
        </PageButton>
      </nav>
    </div>
  );
}
