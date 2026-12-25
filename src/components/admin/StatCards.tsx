import { StatGrid } from "@/components/ui/StatGrid";
import { formatPercent, PASS_MARK } from "@/lib/courses/progress";
import type { AdminStats } from "@/lib/courses/types";

export function StatCards({ stats }: { stats: AdminStats }) {
  const { students, activeTracks, progress, quizScore, published, drafts } =
    stats;
  return (
    <StatGrid
      stats={[
        {
          label: "Total Students",
          value: students.toLocaleString("en-US"),
          color: "text-slate-900",
          note: `Across ${activeTracks} active ${activeTracks === 1 ? "track" : "tracks"}`,
          noteColor: "text-teal-brand-strong",
        },
        {
          label: "Avg. Progress",
          value: formatPercent(progress),
          color: "text-accent",
          note: "Overall completion",
        },
        {
          label: "Avg. Quiz Score",
          value: formatPercent(quizScore),
          color: "text-teal-brand",
          note: `Pass mark: ${PASS_MARK}%`,
        },
        {
          label: "Courses Published",
          value: published.toLocaleString("en-US"),
          color: "text-slate-900",
          note: `${drafts} ${drafts === 1 ? "Draft" : "Drafts"} pending`,
        },
      ]}
    />
  );
}
