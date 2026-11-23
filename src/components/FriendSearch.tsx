import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue.ts";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Player } from "../types/Friend.ts";
import FriendActionButton from "./FriendActionButton.tsx";
import StatusMessage from "./StatusMessage.tsx";

const SEARCH_DELAY_MS = 300;

interface PlayerResultsProps {
  hiddenIds: number[];
  onAdded: () => void;
  query: string;
}

function PlayerResults({ hiddenIds, onAdded, query }: PlayerResultsProps) {
  const players = useFetch<Collection<Player>>(
      `/api/users?${new URLSearchParams({ userNickname: query }).toString()}`,
    ),
    results = (players.data?.member ?? []).filter(
      (player) => !hiddenIds.includes(player.id),
    );

  if (players.status === "loading") {
    return <StatusMessage isLoading>Recherche…</StatusMessage>;
  }

  if (players.status === "error") {
    return (
      <StatusMessage onRetry={players.retry}>
        Impossible de rechercher des joueurs.
      </StatusMessage>
    );
  }

  if (results.length === 0) {
    return <p>Aucun joueur trouvé.</p>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border-2">
      {results.map((player) => (
        <li
          className="flex items-center justify-between gap-2 p-3"
          key={player.id}
        >
          <span className="truncate font-bold">{player.userNickname}</span>
          <FriendActionButton
            body={{ userId: player.id }}
            method="POST"
            onDone={onAdded}
            path="/api/be_friends"
          >
            Ajouter
          </FriendActionButton>
        </li>
      ))}
    </ul>
  );
}

interface FriendSearchProps {
  hiddenIds: number[];
  onAdded: () => void;
}

function FriendSearch({ hiddenIds, onAdded }: FriendSearchProps) {
  const [search, setSearch] = useState(""),
    query = useDebouncedValue(search.trim(), SEARCH_DELAY_MS);

  return (
    <>
      <label className="flex items-center gap-2 rounded-lg border-2 px-2 py-1">
        <SearchIcon className="size-5 shrink-0" />
        <input
          className="min-w-0 flex-1 text-lg outline-none"
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          placeholder="Ajouter un ami par pseudo"
          type="search"
          value={search}
        />
      </label>
      {query !== "" && (
        <PlayerResults hiddenIds={hiddenIds} onAdded={onAdded} query={query} />
      )}
    </>
  );
}

export default FriendSearch;
