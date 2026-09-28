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
    <article className="relative flex gap-3 rounded border p-3">
      <ImagePlaceholder className="h-20 w-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-bold">
            <Link
              className="after:absolute after:inset-0"
              href={`/hunts/${String(id)}`}
            >
              {title}
            </Link>
          </h2>
          <p className="shrink-0 text-xs">
            Durée estimée : {formatDuration(estimatedMinutes)}
          </p>
        </div>
        <p className="text-sm">Difficulté : {difficulty}</p>
        <p className="line-clamp-2 text-sm">{description}</p>
      </div>
    </article>
  );
}

export default HuntCard;
