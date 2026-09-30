import { Link } from "wouter";
import { formatDuration } from "../utils/formatDuration.ts";
import ImagePlaceholder from "./ImagePlaceholder.tsx";

interface HuntCardProps {
  description: string;
  difficulty: string;
  estimatedMinutes: number;
  id: number;
  title: string;
}

function HuntCard({
  description,
  difficulty,
  estimatedMinutes,
  id,
  title,
}: HuntCardProps) {
  return (
    <article className="relative flex items-center gap-3 rounded border p-3">
      <ImagePlaceholder className="h-20 w-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 className="truncate font-bold">
          <Link
            className="after:absolute after:inset-0"
            href={`/hunts/${String(id)}`}
          >
            {title}
          </Link>
        </h2>
        <p className="truncate text-sm">
          {difficulty} · {formatDuration(estimatedMinutes)}
        </p>
        <p className="truncate text-sm">{description}</p>
      </div>
    </article>
  );
}

export default HuntCard;
