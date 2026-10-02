import { StarIcon, TimerIcon, XIcon } from "lucide-react";
import { Link, useParams } from "wouter";
import { ApiError } from "../api/fetchJson.ts";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Hunt } from "../types/Hunt.ts";
import { formatDifficulty } from "../utils/formatDifficulty.ts";
import { formatDuration } from "../utils/formatDuration.ts";

interface HuntDetailContentProps {
  hunt: Hunt;
}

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
      <button
        className="mt-auto rounded-lg bg-primary px-4 py-3 text-lg"
        type="button"
      >
        S'inscrire
      </button>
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
