import type { CourseStatus } from "@/lib/courses/types";

const STYLES: Record<CourseStatus, { label: string; className: string }> = {
  published: {
    label: "Published",
    className:
      "border-teal-brand/20 bg-teal-brand-soft text-teal-brand-strong",
  },
  draft: {
    label: "Draft",
    className: "border-amber-300 bg-amber-50 text-amber-800",
  },
};

export function StatusBadge({ status }: { status: CourseStatus }) {
  const { label, className } = STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-sm font-medium ${className}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${status === "published" ? "bg-teal-brand" : "bg-amber-500"}`}
      />
      {label}
    </span>
  );
}
