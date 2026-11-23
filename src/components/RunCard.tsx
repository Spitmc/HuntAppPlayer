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
    <article className="flex items-center gap-3 rounded border p-3">
      <ImagePlaceholder className="h-16 w-16 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="font-bold">{title}</h2>
        <RunModeBadge isTeamRun={isTeamRun} />
        <p className="text-sm">
          {solvedCount}/{totalCount} énigmes
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <p className="text-xs">Énigme suivante : #{nextRiddlePosition}</p>
        <Link
          className="rounded bg-primary px-3 py-1 text-sm"
          href={`/runs/${String(id)}`}
        >
          Reprendre
        </Link>
      </div>
    </article>
  );
}

export default RunCard;
