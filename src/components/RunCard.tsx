import { Link } from "wouter";
import ImagePlaceholder from "./ImagePlaceholder.tsx";
import RunModeBadge from "./RunModeBadge.tsx";

interface RunCardProps {
  id: number;
  isTeamRun: boolean;
  nextRiddlePosition: number;
  solvedCount: number;
  title: string;
  totalCount: number;
}

/**
 * Hunt in progress shown in "Mes chasses", with a button to resume it.
 */
function RunCard({
  id,
  isTeamRun,
  nextRiddlePosition,
  solvedCount,
  title,
  totalCount,
}: RunCardProps) {
  return (
    <article className="flex items-center gap-3.5 rounded-2xl border border-secondary/20 bg-white p-3.5 shadow-sm">
      <ImagePlaceholder className="size-16 shrink-0 overflow-hidden rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="line-clamp-2 text-base leading-snug font-semibold text-ink">
          {title}
        </h2>
        <RunModeBadge isTeamRun={isTeamRun} />
        <p className="text-xs font-medium text-ink/70">
          {solvedCount}/{totalCount} énigmes
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <p className="text-[11px] font-medium text-ink/60">
          Énigme #{nextRiddlePosition}
        </p>
        <Link
          className="rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-transform active:scale-95"
          href={`/runs/${String(id)}`}
        >
          Reprendre
        </Link>
      </div>
    </article>
  );
}

export default RunCard;
