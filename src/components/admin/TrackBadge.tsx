interface TrackBadgeProps {
  track: string | null;
  /** The names of all tracks. Neighbors in this list get different colors. */
  tracks: string[];
}

export function TrackBadge({ track, tracks }: TrackBadgeProps) {
  if (!track) return <span className="text-slate-500">No track</span>;
  const color =
    tracks.indexOf(track) % 2 === 1
      ? "bg-slate-100 text-slate-700"
      : "bg-accent-soft text-accent-strong";
  return (
    <span
      className={`inline-block max-w-full rounded-lg px-2.5 py-1 text-sm [overflow-wrap:anywhere] xl:max-w-56 ${color}`}
    >
      {track}
    </span>
  );
}
