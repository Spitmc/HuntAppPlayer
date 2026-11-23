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
    <section className="flex flex-col items-center gap-4 py-10 text-center">
      <p>Aucune énigme en cours pour cette chasse.</p>
      <Link className="rounded-lg bg-primary px-4 py-2" href="/runs">
        Retour à mes chasses
      </Link>
    </section>
  );
}

function RunFinished({ finalScore }: RunFinishedProps) {
  return (
    <section className="flex flex-col items-center gap-4 py-10 text-center">
      <h1 className="text-2xl font-bold">Chasse terminée !</h1>
      <p className="text-lg">Votre score : {finalScore} points</p>
      <Link className="rounded-lg bg-primary px-4 py-2" href="/hunts">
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
      fallback={<div className="h-64 w-full rounded-2xl bg-gray-200" />}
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
      <h1 className="border-b pb-2 text-2xl">
        Énigme n°{step.position}/{step.total}
      </h1>
      <ImagePlaceholder className="h-48 w-full rounded-2xl" />
      <h2 className="text-xl font-bold">{step.riddleTitle}</h2>
      <p className="text-lg">{step.riddleStatement}</p>
      {typeof step.riddleHint === "string" && (
        <details>
          <summary>Indice</summary>
          <p>{step.riddleHint}</p>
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
