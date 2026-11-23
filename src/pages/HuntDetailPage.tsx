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

function HuntNotFound() {
  return (
    <section className="flex flex-col items-center gap-4 py-10 text-center">
      <p>Cette chasse n'existe pas ou n'est plus disponible.</p>
      <Link className="rounded-lg bg-primary px-4 py-2" href="/hunts">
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
    <div className="mt-auto flex flex-col gap-2">
      {error !== "" && <p className="text-sm text-red-600">{error}</p>}
      <button
        className="rounded-lg bg-primary px-4 py-3 text-lg disabled:opacity-50"
        disabled={isSending}
        onClick={() => {
          startHunt("solo");
        }}
        type="button"
      >
        Jouer en solo
      </button>
      <button
        className="rounded-lg border-2 px-4 py-3 text-lg disabled:opacity-50"
        disabled={isSending || !hasTeam}
        onClick={() => {
          startHunt("team");
        }}
        type="button"
      >
        Jouer en équipe
      </button>
      {myTeam.status === "success" && !hasTeam && (
        <p className="text-center text-sm">
          Rejoignez une <Link href="/team">équipe</Link> pour jouer en équipe.
        </p>
      )}
      {hasTeam && (
        <p className="text-center text-xs">
          En équipe, votre score compte dans la moyenne de votre équipe. En
          solo, il ne compte que pour vous.
        </p>
      )}
    </div>
  );
}

function HuntDetailContent({ hunt }: HuntDetailContentProps) {
  return (
    <>
      <div className="relative">
        <ImagePlaceholder className="h-48 w-full rounded-2xl" />
        <Link
          aria-label="Fermer"
          className="absolute top-2 right-2 rounded-full border bg-white p-1"
          href="/hunts"
        >
          <XIcon className="size-6" />
        </Link>
      </div>
      <h1 className="border-b pb-2 text-2xl font-bold">{hunt.huntTitle}</h1>
      <ul className="flex flex-col gap-2">
        <li className="flex items-center gap-3">
          <TimerIcon className="size-6 shrink-0" />
          Temps estimé : {formatDuration(hunt.huntEstimatedMinutes)}
        </li>
        <li className="flex items-center gap-3">
          <StarIcon className="size-6 shrink-0" />
          Difficulté : {formatDifficulty(hunt.difficultyLevel)}
        </li>
      </ul>
      <p>{hunt.huntDescription}</p>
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
