import HuntCard from "../components/HuntCard.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Hunt } from "../types/Hunt.ts";
import { formatDifficulty } from "../utils/formatDifficulty.ts";

interface HuntCardListProps {
  hunts: Hunt[];
}

/**
 * Only published hunts are shown.
 */
function isPublished(hunt: Hunt): boolean {
  return hunt.huntStatus === "HUNT_PUBLISHED";
}

function HuntCardList({ hunts }: HuntCardListProps) {
  if (hunts.length === 0) {
    return (
      <StatusMessage>Aucune chasse disponible pour le moment.</StatusMessage>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {hunts.map((hunt) => (
        <li key={hunt.id}>
          <HuntCard
            description={hunt.huntDescription ?? ""}
            difficulty={formatDifficulty(hunt.difficultyLevel)}
            estimatedMinutes={hunt.huntEstimatedMinutes}
            id={hunt.id}
            title={hunt.huntTitle}
          />
        </li>
      ))}
    </ul>
  );
}

function HuntListPage() {
  const hunts = useFetch<Collection<Hunt>>("/api/hunts");

  return (
    <>
      <h1>Liste des chasses</h1>
      {hunts.status === "loading" && (
        <StatusMessage isLoading>Chargement des chasses…</StatusMessage>
      )}
      {hunts.status === "error" && (
        <StatusMessage onRetry={hunts.retry}>
          Impossible de charger les chasses.
        </StatusMessage>
      )}
      {hunts.status === "success" && (
        <HuntCardList hunts={hunts.data.member.filter(isPublished)} />
      )}
    </>
  );
}

export default HuntListPage;
