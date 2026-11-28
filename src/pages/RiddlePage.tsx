import { lazy, Suspense, useState } from "react";
import { Link, useParams } from "wouter";
import { ApiError } from "../api/fetchJson.ts";
import AbandonButton from "../components/AbandonButton.tsx";
import AnswerForm from "../components/AnswerForm.tsx";
import ArrivalButton from "../components/ArrivalButton.tsx";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { AnswerResult, CurrentStep } from "../types/Step.ts";

// Leaflet is only downloaded when a riddle with a place to reach is shown
const RiddleMap = lazy(() => import("../components/RiddleMap.tsx"));

interface RiddleContentProps {
  onAnswered: (result: AnswerResult) => void;
  onArrived: () => void;
  runId: string;
  step: CurrentStep;
}

interface StepMapProps {
  step: CurrentStep;
}

interface RunFinishedProps {
  finalScore: number;
}

function NoCurrentRiddle() {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-secondary/20 bg-white px-6 py-10 text-center shadow-sm">
      <p className="text-sm text-ink/75">
        Aucune énigme en cours pour cette chasse.
      </p>
      <Link
        className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
        href="/runs"
      >
        Retour à mes chasses
      </Link>
    </section>
  );
}

function RunFinished({ finalScore }: RunFinishedProps) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-2xl border border-secondary/20 bg-white px-6 py-10 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-ink">Chasse terminée !</h1>
      <p className="rounded-full bg-primary/15 px-4 py-1.5 text-lg font-bold text-primary-dark">
        {finalScore} points
      </p>
      <Link
        className="mt-2 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
        href="/hunts"
      >
        Voir les autres chasses
      </Link>
    </section>
  );
}

// The map leads the players to the place of the riddle. A GPS riddle has none:
// finding the place is the riddle itself, its position must stay hidden.
function StepMap({ step }: StepMapProps) {
  const latitude = step.location?.latitude,
    longitude = step.location?.longitude;

  if (
    step.riddleType === "RIDDLE_TYPE_GPS" ||
    typeof latitude !== "number" ||
    typeof longitude !== "number"
  ) {
    return null;
  }

  return (
    <Suspense
      fallback={
        <div className="h-64 w-full animate-pulse rounded-2xl bg-accent/40" />
      }
    >
      <RiddleMap
        label={step.location?.label}
        latitude={latitude}
        longitude={longitude}
      />
    </Suspense>
  );
}

function RiddleContent({
  onAnswered,
  onArrived,
  runId,
  step,
}: RiddleContentProps) {
  const mustArrive =
    typeof step.location === "object" && typeof step.arrivedAt !== "string";

  return (
    <>
      <div className="flex items-center justify-between border-b border-secondary/20 pb-3">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          Énigme n°{step.position}
        </h1>
        <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary-dark">
          {step.position} / {step.total}
        </span>
      </div>

      <ImagePlaceholder className="h-44 w-full rounded-2xl" />

      <section className="flex flex-col gap-2 rounded-2xl border border-secondary/20 bg-white p-4 shadow-sm">
        <h2 className="text-lg leading-snug font-bold text-ink">
          {step.riddleTitle}
        </h2>
        <p className="text-sm leading-relaxed text-ink/85">
          {step.riddleStatement}
        </p>
      </section>

      {typeof step.riddleHint === "string" && (
        <details className="rounded-2xl border border-secondary/25 bg-accent/35 p-3.5 text-sm">
          <summary className="cursor-pointer font-semibold text-ink">
            Indice
          </summary>
          <p className="mt-2 leading-relaxed text-ink/85">{step.riddleHint}</p>
        </details>
      )}

      <StepMap step={step} />

      {mustArrive ? (
        <ArrivalButton
          locationLabel={step.location?.label}
          onArrived={onArrived}
          stepId={step.stepId}
        />
      ) : (
        <AnswerForm key={step.stepId} onSolved={onAnswered} step={step} />
      )}

      <AbandonButton runId={runId} />
    </>
  );
}

function RiddlePage() {
  const { id } = useParams<"/runs/:id">(),
    step = useFetch<CurrentStep>(`/api/runs/${id}/current_step`),
    [finalScore, setFinalScore] = useState<null | number>(null);

  if (finalScore !== null) {
    return <RunFinished finalScore={finalScore} />;
  }

  if (step.status === "loading") {
    return <StatusMessage isLoading>Chargement de l'énigme…</StatusMessage>;
  }

  if (
    step.status === "error" &&
    step.error instanceof ApiError &&
    step.error.status === 404
  ) {
    return <NoCurrentRiddle />;
  }

  if (step.status === "error") {
    return (
      <StatusMessage onRetry={step.retry}>
        Impossible de charger l'énigme.
      </StatusMessage>
    );
  }

  return (
    <RiddleContent
      onAnswered={(result) => {
        if (result.finished) {
          setFinalScore(result.finalScore ?? 0);
          return;
        }
        step.retry();
      }}
      onArrived={step.retry}
      runId={id}
      step={step.data}
    />
  );
}

export default RiddlePage;
