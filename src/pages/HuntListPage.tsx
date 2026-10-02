import { useState } from "react";
import HuntCard from "../components/HuntCard.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Hunt } from "../types/Hunt.ts";
import { formatDifficulty } from "../utils/formatDifficulty.ts";

interface HuntPageProps {
  isFirst: boolean;
  isLast: boolean;
  onLoadMore: (path: string) => void;
  path: string;
}

interface HuntPageContentProps extends Omit<HuntPageProps, "path"> {
  collection: Collection<Hunt>;
}

/**
 * Only published hunts are shown.
 */
function isPublished(hunt: Hunt): boolean {
  return hunt.huntStatus === "HUNT_PUBLISHED";
}

function HuntPageContent({
  collection,
  isFirst,
  isLast,
  onLoadMore,
}: HuntPageContentProps) {
  const hunts = collection.member.filter(isPublished),
    nextPage = collection.view?.next ?? "";

  if (isFirst && hunts.length === 0 && nextPage === "") {
    return (
      <StatusMessage>Aucune chasse disponible pour le moment.</StatusMessage>
    );
  }

  return (
    <>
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
      {isLast && nextPage !== "" && (
        <button
          className="self-center rounded-lg border border-primary px-4 py-2"
          onClick={() => {
            onLoadMore(nextPage);
          }}
          type="button"
        >
          Voir plus
        </button>
      )}
    </>
  );
}

/**
 * One page of the API list: it loads itself and shows its own loading or error state.
 */
function HuntPage({ isFirst, isLast, onLoadMore, path }: HuntPageProps) {
  const hunts = useFetch<Collection<Hunt>>(path);

  if (hunts.status === "loading") {
    return <StatusMessage isLoading>Chargement des chasses…</StatusMessage>;
  }

  if (hunts.status === "error") {
    return (
      <StatusMessage onRetry={hunts.retry}>
        Impossible de charger les chasses.
      </StatusMessage>
    );
  }

  return (
    <HuntPageContent
      collection={hunts.data}
      isFirst={isFirst}
      isLast={isLast}
      onLoadMore={onLoadMore}
    />
  );
}

function HuntListPage() {
  const [pagePaths, setPagePaths] = useState(["/api/hunts"]);

  return (
    <>
      <h1>Liste des chasses</h1>
      {pagePaths.map((path, index) => (
        <HuntPage
          isFirst={index === 0}
          isLast={index === pagePaths.length - 1}
          key={path}
          onLoadMore={(nextPath) => {
            setPagePaths((paths) => [...paths, nextPath]);
          }}
          path={path}
        />
      ))}
    </>
  );
}

export default HuntListPage;
