import { ChevronRightIcon, ClockIcon } from "lucide-react";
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

const DIFFICULTY_STYLES: Record<string, string> = {
  difficile: "bg-red-100 text-red-700",
  facile: "bg-primary/15 text-primary-dark",
  moyenne: "bg-amber-100 text-amber-800",
};

function HuntCard({
  description,
  difficulty,
  estimatedMinutes,
  id,
  title,
}: HuntCardProps) {
  const difficultyStyle =
    DIFFICULTY_STYLES[difficulty.toLowerCase()] ?? "bg-accent/50 text-ink";

  return (
    <article className="relative flex items-center gap-3.5 rounded-2xl border border-secondary/20 bg-white p-3.5 shadow-sm transition-transform active:scale-[0.98]">
      <ImagePlaceholder className="size-20 shrink-0 overflow-hidden rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="truncate text-base font-semibold text-ink">
          <Link
            className="after:absolute after:inset-0"
            href={`/hunts/${String(id)}`}
          >
            {title}
          </Link>
        </h2>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <span className={`rounded-full px-2.5 py-0.5 ${difficultyStyle}`}>
            {difficulty}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/50 px-2.5 py-0.5 text-ink">
            <ClockIcon className="size-3.5" />
            {formatDuration(estimatedMinutes)}
          </span>
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-ink/75">
          {description}
        </p>
      </div>
      <ChevronRightIcon className="size-5 shrink-0 text-secondary/45" />
    </article>
  );
}

export default HuntCard;
