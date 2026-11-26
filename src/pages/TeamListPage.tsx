import {
  ChevronRightIcon,
  GlobeIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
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
  const isInvite = team.clanJoinMode === "CLAN_INVITE",
    JoinModeIcon = isInvite ? LockIcon : GlobeIcon;

  return (
    <li>
      <Link
        className="flex items-center gap-3 px-3.5 py-3 transition-colors active:bg-accent/30"
        href={`/team/${String(team.id)}`}
      >
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base font-bold text-primary-dark uppercase"
        >
          {team.clanName.charAt(0)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
              {team.clanName}
            </span>
            <StatBadge
              icon={UsersIcon}
              label="Membres"
              value={`${String(team.memberCount)}/${String(MAX_TEAM_MEMBERS)}`}
            />
            {typeof team.score === "number" && (
              <StatBadge icon={TrophyIcon} label="Score" value={team.score} />
            )}
          </span>
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-accent/50 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-ink">
            <JoinModeIcon aria-hidden className="size-3.5" />
            {isInvite ? "Sur invitation" : "Ouvert"}
          </span>
        </span>
        <ChevronRightIcon
          aria-hidden
          className="size-5 shrink-0 text-secondary/45"
        />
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
        <ul className="flex flex-col divide-y divide-secondary/15 overflow-hidden rounded-2xl border border-secondary/20 bg-white shadow-sm">
          {teams.map((team) => (
            <TeamItem key={team.id} team={team} />
          ))}
        </ul>
      )}
      {isLast && nextPage !== "" && (
        <button
          className="w-full rounded-xl border-2 border-primary bg-white px-5 py-3 text-sm font-semibold text-primary-dark shadow-sm transition-transform active:scale-[0.98]"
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
      <label className="flex items-center gap-2 rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-secondary/60" />
        <span className="sr-only">Rechercher une équipe</span>
        <input
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/50"
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          placeholder="Rechercher une équipe"
          type="search"
          value={search}
        />
      </label>
      <h2 className="text-lg font-bold text-ink">Trouver une équipe</h2>
      <TeamResults key={query} query={query} />
      <Link
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
        href="/team/new"
      >
        <PlusIcon aria-hidden className="size-5" />
        Créer une nouvelle équipe
      </Link>
    </>
  );
}

export default TeamListPage;
