import { cardClass } from "@/components/ui/styles";
import type { AdminStats } from "@/lib/courses/types";

export function StatCards({ stats }: { stats: AdminStats }) {
  const cards = [
    {
      label: "Total Courses",
      value: stats.published + stats.drafts,
      color: "text-slate-900",
      note: `${stats.published} Published · ${stats.drafts} Draft`,
      noteColor: "text-teal-brand-strong",
    },
    {
      label: "Total Lessons",
      value: stats.lessons,
      color: "text-accent",
      note: "Videos & PDF notes",
    },
    {
      label: "Enrollments",
      value: stats.enrollments,
      color: "text-teal-brand",
      note: "Across all tracks",
    },
    {
      label: "Active Students",
      value: stats.students,
      color: "text-slate-900",
      note: "Registered accounts",
    },
  ];

  return (
    <dl className="mt-8 grid gap-4 min-[480px]:grid-cols-2 sm:gap-6 xl:grid-cols-4">
      {cards.map(({ label, value, color, note, noteColor }) => (
        <div key={label} className={`${cardClass} p-5 sm:p-6`}>
          <dt className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            {label}
          </dt>
          <dd className={`mt-1.5 text-3xl font-extrabold ${color}`}>
            {value.toLocaleString("en-US")}
          </dd>
          <dd className={`mt-1.5 text-sm ${noteColor ?? "text-slate-500"}`}>
            {note}
          </dd>
        </div>
      ))}
    </dl>
  );
}
