import { cardClass } from "@/components/ui/styles";

export interface Stat {
  label: string;
  value: string;
  /** The text color class of the value. */
  color: string;
  note: string;
  noteColor?: string;
}

/** The row of statistics cards on the admin pages. */
export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    <dl className="mt-8 grid gap-4 min-[480px]:grid-cols-2 sm:gap-6 xl:grid-cols-4">
      {stats.map(({ label, value, color, note, noteColor }) => (
        <div key={label} className={`${cardClass} p-5 sm:p-6`}>
          <dt className="text-xs font-medium tracking-wider text-slate-500 uppercase">
            {label}
          </dt>
          <dd className={`mt-1.5 text-3xl font-extrabold ${color}`}>{value}</dd>
          <dd className={`mt-1.5 text-sm ${noteColor ?? "text-slate-500"}`}>
            {note}
          </dd>
        </div>
      ))}
    </dl>
  );
}
