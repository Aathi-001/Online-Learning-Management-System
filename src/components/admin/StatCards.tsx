import { StatGrid } from "@/components/ui/StatGrid";
import type { AdminStats } from "@/lib/courses/types";

export function StatCards({ stats }: { stats: AdminStats }) {
  return (
    <StatGrid
      stats={[
        {
          label: "Total Courses",
          value: (stats.published + stats.drafts).toLocaleString("en-US"),
          color: "text-slate-900",
          note: `${stats.published} Published · ${stats.drafts} Draft`,
          noteColor: "text-teal-brand-strong",
        },
        {
          label: "Total Lessons",
          value: stats.lessons.toLocaleString("en-US"),
          color: "text-accent",
          note: "Videos & PDF notes",
        },
        {
          label: "Enrollments",
          value: stats.enrollments.toLocaleString("en-US"),
          color: "text-teal-brand",
          note: "Across all tracks",
        },
        {
          label: "Active Students",
          value: stats.students.toLocaleString("en-US"),
          color: "text-slate-900",
          note: "Registered accounts",
        },
      ]}
    />
  );
}
