import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { useDebouncedValue } from "../hooks/useDebouncedValue.ts";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Player } from "../types/Friend.ts";
import FriendActionButton from "./FriendActionButton.tsx";
import PlayerAvatar from "./PlayerAvatar.tsx";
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
    return (
      <p className="rounded-2xl border border-secondary/20 bg-white px-4 py-6 text-center text-sm text-ink/75 shadow-sm">
        Aucun joueur trouvé.
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-secondary/15 overflow-hidden rounded-2xl border border-secondary/20 bg-white shadow-sm">
      {results.map((player) => (
        <li className="flex items-center gap-3 px-3.5 py-3" key={player.id}>
          <PlayerAvatar nickname={player.userNickname} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
            {player.userNickname}
          </span>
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
      <label className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-secondary/60" />
        <span className="sr-only">Rechercher un joueur</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/50"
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
