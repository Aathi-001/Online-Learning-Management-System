interface ProgressBarProps {
  /** From 0 to 100. */
  percent: number;
  /** Read out by screen readers. */
  label: string;
  color?: "teal" | "blue";
}

export function ProgressBar({
  percent,
  label,
  color = "teal",
}: ProgressBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 overflow-hidden rounded-full bg-slate-100"
    >
      <div
        style={{ width: `${percent}%` }}
        className={`h-full rounded-full ${color === "teal" ? "bg-teal-brand" : "bg-accent"}`}
      />
    </div>
  );
}
