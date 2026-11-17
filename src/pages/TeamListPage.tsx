import { PlusIcon, SearchIcon, TrophyIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import { useDebouncedValue } from "../hooks/useDebouncedValue.ts";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Team } from "../types/Team.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

const SEARCH_DELAY_MS = 300;

/**
 * First page of the list. The API filters the teams by name with "clanName",
 * and keeps this filter in its "next" links, so the results stay paginated.
 */
function getFirstPagePath(query: string): string {
  return query === ""
    ? "/api/clans"
    : `/api/clans?${new URLSearchParams({ clanName: query }).toString()}`;
}

interface TeamPageProps {
  isFirst: boolean;
  isLast: boolean;
  onLoadMore: (path: string) => void;
  path: string;
  query: string;
}

interface TeamPageContentProps extends Omit<TeamPageProps, "path"> {
  collection: Collection<Team>;
}

function TeamItem({ team }: { team: Team }) {
  return (
    <li>
      <Link
        className="flex items-center justify-between gap-2 p-3"
        href={`/team/${String(team.id)}`}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-bold">{team.clanName}</span>
          <span className="text-xs">
            {team.clanJoinMode === "CLAN_INVITE" ? "Sur invitation" : "Ouvert"}
          </span>
        </span>
        <StatBadge
          icon={UsersIcon}
          label="Membres"
          value={`${String(team.memberCount)}/${String(MAX_TEAM_MEMBERS)}`}
        />
        {typeof team.score === "number" && (
          <StatBadge icon={TrophyIcon} label="Score" value={team.score} />
        )}
      </Link>
    </li>
  );
}

function TeamPageContent({
  collection,
  isFirst,
  isLast,
  onLoadMore,
  query,
}: TeamPageContentProps) {
  /*
   * The API already filters by name (see getFirstPagePath). This filter is kept
   * for an API that ignores "clanName": then it only applies to loaded teams.
   */
  const teams = collection.member.filter((team) =>
      team.clanName.toLowerCase().includes(query),
    ),
    nextPage = collection.view?.next ?? "";

  if (isFirst && teams.length === 0 && nextPage === "") {
    return <StatusMessage>Aucune équipe trouvée.</StatusMessage>;
  }

  return (
    <>
      {teams.length > 0 && (
        <ul className="flex flex-col divide-y rounded-lg border-2">
          {teams.map((team) => (
            <TeamItem key={team.id} team={team} />
          ))}
        </ul>
      )}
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
function TeamPage({ path, ...contentProps }: TeamPageProps) {
  const teams = useFetch<Collection<Team>>(path);

  if (teams.status === "loading") {
    return <StatusMessage isLoading>Chargement des équipes…</StatusMessage>;
  }

  if (teams.status === "error") {
    return (
      <StatusMessage onRetry={teams.retry}>
        Impossible de charger les équipes.
      </StatusMessage>
    );
  }

  return <TeamPageContent collection={teams.data} {...contentProps} />;
}

function TeamResults({ query }: { query: string }) {
  const [pagePaths, setPagePaths] = useState(() => [getFirstPagePath(query)]);

  return (
    <>
      {pagePaths.map((path, index) => (
        <TeamPage
          isFirst={index === 0}
          isLast={index === pagePaths.length - 1}
          key={path}
          onLoadMore={(nextPath) => {
            setPagePaths((paths) => [...paths, nextPath]);
          }}
          path={path}
          query={query}
        />
      ))}
    </>
  );
}

function TeamListPage() {
  const [search, setSearch] = useState(""),
    query = useDebouncedValue(search.trim().toLowerCase(), SEARCH_DELAY_MS);

  return (
    <>
      <TeamHeader />
      <label className="flex items-center gap-2 rounded-lg border-2 px-2 py-1">
        <SearchIcon className="size-5 shrink-0" />
        <span className="sr-only">Rechercher une équipe</span>
        <input
          className="min-w-0 flex-1 text-lg outline-none"
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          placeholder="Rechercher"
          type="search"
          value={search}
        />
      </label>
      <h2 className="text-lg">Trouver une équipe</h2>
      {/* A new search starts again from the first page. */}
      <TeamResults key={query} query={query} />
      <Link
        className="flex items-center justify-center gap-2 self-center rounded-lg bg-black px-6 py-2 text-white"
        href="/team/new"
      >
        <PlusIcon className="size-6" />
        Créer une nouvelle équipe
      </Link>
    </>
  );
}

export default TeamListPage;
