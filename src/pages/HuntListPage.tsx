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

function HuntPageContent({
  collection,
  isFirst,
  isLast,
  onLoadMore,
}: HuntPageContentProps) {
  // Only published hunts are requested from the API.
  const hunts = collection.member,
    nextPage = collection.view?.next ?? "";

  if (isFirst && hunts.length === 0 && nextPage === "") {
    return (
      <StatusMessage>Aucune chasse disponible pour le moment.</StatusMessage>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3.5">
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
          className="mt-2 w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98] active:bg-primary-dark"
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
  const [pagePaths, setPagePaths] = useState([
    "/api/hunts?huntStatus=HUNT_PUBLISHED",
  ]);

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-ink">
        Liste des chasses
      </h1>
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
