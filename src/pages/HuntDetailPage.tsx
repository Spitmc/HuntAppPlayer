import { StarIcon, TimerIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ApiError } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import HuntRanking from "../components/HuntRanking.tsx";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Hunt } from "../types/Hunt.ts";
import type { MyTeam } from "../types/Team.ts";
import { formatDifficulty } from "../utils/formatDifficulty.ts";
import { formatDuration } from "../utils/formatDuration.ts";

interface HuntDetailContentProps {
  hunt: Hunt;
}

interface StartHuntButtonsProps {
  huntId: number;
}

type RunMode = "solo" | "team";

const DIFFICULTY_STYLES: Record<string, string> = {
  difficile: "bg-red-100 text-red-700",
  facile: "bg-primary/15 text-primary-dark",
  moyenne: "bg-amber-100 text-amber-800",
};

function HuntNotFound() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-secondary/20 bg-white px-6 py-10 text-center shadow-sm">
      <p className="text-sm text-ink/75">
        Cette chasse n'existe pas ou n'est plus disponible.
      </p>
      <Link
        className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
        href="/hunts"
      >
        Retour à la liste des chasses
      </Link>
    </section>
  );
}

function StartHuntButtons({ huntId }: StartHuntButtonsProps) {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    myTeam = useFetch<MyTeam>("/api/me/clan"),
    hasTeam = myTeam.status === "success" && myTeam.data.clanId !== null;

  function startHunt(mode: RunMode) {
    setIsSending(true);
    setError("");
    sendJson<{ id: number }>(`/api/hunts/${String(huntId)}/runs?mode=${mode}`)
      .then((run) => {
        setLocation(`/runs/${String(run.id)}`);
      })
      .catch((startError: unknown) => {
        setIsSending(false);
        setError(
          startError instanceof ApiError && startError.status === 422
            ? startError.message
            : "Impossible de commencer la chasse.",
        );
      });
  }

  return (
    <div className="mt-auto flex flex-col gap-2.5 pt-2">
      {error !== "" && (
        <p className="rounded-xl bg-red-100 px-3.5 py-2 text-center text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <button
        className="w-full rounded-xl bg-primary px-4 py-3.5 text-base font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
        disabled={isSending}
        onClick={() => {
          startHunt("solo");
        }}
        type="button"
      >
        Jouer en solo
      </button>
      <button
        className="w-full rounded-xl border-2 border-primary bg-white px-4 py-3 text-base font-semibold text-primary-dark shadow-sm transition-transform active:scale-[0.98] disabled:shadow-none"
        disabled={isSending || !hasTeam}
        onClick={() => {
          startHunt("team");
        }}
        type="button"
      >
        Jouer en équipe
      </button>
      {myTeam.status === "success" && !hasTeam && (
        <p className="text-center text-xs text-ink/75">
          Rejoignez une{" "}
          <Link
            className="font-semibold text-primary-dark underline"
            href="/team"
          >
            équipe
          </Link>{" "}
          pour jouer en équipe.
        </p>
      )}
      {hasTeam && (
        <p className="text-center text-xs text-ink/70">
          En équipe, votre score compte dans la moyenne de votre équipe. En
          solo, il ne compte que pour vous.
        </p>
      )}
    </div>
  );
}

function HuntDetailContent({ hunt }: HuntDetailContentProps) {
  const difficultyLabel = formatDifficulty(hunt.difficultyLevel),
    difficultyStyle =
      DIFFICULTY_STYLES[difficultyLabel.toLowerCase()] ??
      "bg-accent/50 text-ink";

  return (
    <>
      <div className="relative">
        <ImagePlaceholder className="h-48 w-full rounded-2xl" />
        <Link
          aria-label="Fermer"
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-secondary/20 bg-white/95 text-ink shadow-sm backdrop-blur-sm transition-transform active:scale-95"
          href="/hunts"
        >
          <XIcon className="size-5" />
        </Link>
      </div>

      <div className="flex flex-col gap-3">
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-ink">
          {hunt.huntTitle}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${difficultyStyle}`}
          >
            <StarIcon className="size-3.5" />
            {difficultyLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/50 px-3 py-1 text-ink">
            <TimerIcon className="size-3.5" />
            {formatDuration(hunt.huntEstimatedMinutes)}
          </span>
        </div>
      </div>

      {hunt.huntDescription && (
        <p className="rounded-2xl border border-secondary/20 bg-white p-4 text-sm leading-relaxed text-ink/85 shadow-sm">
          {hunt.huntDescription}
        </p>
      )}

      <HuntRanking huntId={hunt.id} />
      <StartHuntButtons huntId={hunt.id} />
    </>
  );
}

function HuntDetailPage() {
  const { id } = useParams<"/hunts/:id">(),
    hunt = useFetch<Hunt>(`/api/hunts/${id}`);

  if (hunt.status === "loading") {
    return <StatusMessage isLoading>Chargement de la chasse…</StatusMessage>;
  }

  /**
   * A 404 and a hunt that is not published (draft, archived) look the same to players.
   */
  if (
    (hunt.status === "error" &&
      hunt.error instanceof ApiError &&
      hunt.error.status === 404) ||
    (hunt.status === "success" && hunt.data.huntStatus !== "HUNT_PUBLISHED")
  ) {
    return <HuntNotFound />;
  }

  if (hunt.status === "error") {
    return (
      <StatusMessage onRetry={hunt.retry}>
        Impossible de charger la chasse.
      </StatusMessage>
    );
  }

  return <HuntDetailContent hunt={hunt.data} />;
}

export default HuntDetailPage;
