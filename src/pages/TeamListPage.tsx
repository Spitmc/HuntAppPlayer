import { PlusIcon, SearchIcon, TrophyIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import { useFetchAll } from "../hooks/useFetchAll.ts";
import type { Team } from "../types/Team.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

interface TeamResultsProps {
  query: string;
}

function TeamResults({ query }: TeamResultsProps) {
  const teams = useFetchAll<Team>("/api/clans"),
    results =
      teams.status === "success"
        ? teams.data.filter((team) =>
            team.clanName.toLowerCase().includes(query),
          )
        : [];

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

  if (results.length === 0) {
    return <StatusMessage>Aucune équipe trouvée.</StatusMessage>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border-2">
      {results.map((team) => (
        <li key={team.id}>
          <Link
            className="flex items-center justify-between gap-2 p-3"
            href={`/team/${String(team.id)}`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-bold">
                {team.clanName}
              </span>
              <span className="text-xs">
                {team.clanJoinMode === "CLAN_INVITE"
                  ? "Sur invitation"
                  : "Ouvert"}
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
      ))}
    </ul>
  );
}

function TeamListPage() {
  const [search, setSearch] = useState("");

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
      <TeamResults query={search.trim().toLowerCase()} />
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
