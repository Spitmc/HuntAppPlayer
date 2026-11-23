import { Link } from "wouter";
import RunCard from "../components/RunCard.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { OngoingRun } from "../types/Run.ts";

function RunListPage() {
  const runs = useFetch<OngoingRun[]>("/api/me/runs/ongoing");

  if (runs.status === "loading") {
    return <StatusMessage isLoading>Chargement de vos chasses…</StatusMessage>;
  }

  if (runs.status === "error") {
    return (
      <StatusMessage onRetry={runs.retry}>
        Impossible de charger vos chasses.
      </StatusMessage>
    );
  }

  return (
    <>
      <h1>Mes chasses</h1>
      {runs.data.length === 0 ? (
        <section className="flex flex-col items-center gap-4 py-10 text-center">
          <p>Aucune chasse en cours.</p>
          <Link className="rounded-lg bg-primary px-4 py-2" href="/hunts">
            Trouver une chasse
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col gap-3">
          {runs.data.map((run) => (
            <li key={run.id}>
              <RunCard
                id={run.id}
                isTeamRun={run.teamRun}
                nextRiddlePosition={run.solvedCount + 1}
                solvedCount={run.solvedCount}
                title={run.hunt.title}
                totalCount={run.hunt.riddleCount}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default RunListPage;
