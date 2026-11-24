import { PencilIcon, TrophyIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "wouter";
import Dialog from "../components/Dialog.tsx";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamActions from "../components/TeamActions.tsx";
import TeamMemberList from "../components/TeamMemberList.tsx";
import { type FetchResult, useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { MyTeam, Team, TeamMember } from "../types/Team.ts";
import type { Me } from "../types/User.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

const TITLE = "Détails de l'équipe";

interface TeamDetailPageProps {
  // Loaded once by TeamHomePage, which keeps it while dialogs open and close.
  myTeam: FetchResult<MyTeam> & { retry: () => void };
  onTeamChange: () => void;
}

function TeamDetailPage({ myTeam, onTeamChange }: TeamDetailPageProps) {
  const { id } = useParams<{ id: string }>(),
    [error, setError] = useState(""),
    [inviteCode, setInviteCode] = useState(""),
    me = useFetch<Me>("/api/me"),
    members = useFetch<Collection<TeamMember>>(`/api/clans/${id}/members`),
    team = useFetch<Team>(`/api/clans/${id}`),
    isChief =
      members.data?.member.some(
        (member) =>
          member.userId === me.data?.id && member.clanRole === "CLAN_CHIEF",
      ) === true;

  if (
    team.status === "loading" ||
    members.status === "loading" ||
    me.status === "loading" ||
    myTeam.status === "loading"
  ) {
    return (
      <Dialog closeHref="/team" title={TITLE}>
        <StatusMessage isLoading>Chargement…</StatusMessage>
      </Dialog>
    );
  }

  if (
    team.status === "error" ||
    members.status === "error" ||
    me.status === "error" ||
    myTeam.status === "error"
  ) {
    return (
      <Dialog closeHref="/team" title={TITLE}>
        <StatusMessage
          onRetry={() => {
            team.retry();
            members.retry();
            me.retry();
            myTeam.retry();
          }}
        >
          Équipe introuvable.
        </StatusMessage>
      </Dialog>
    );
  }

  return (
    <Dialog closeHref="/team" title={TITLE}>
      <section className="flex justify-between gap-3 rounded-2xl border-2 p-3">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold">{team.data.clanName}</h3>
            {isChief && (
              <Link aria-label="Modifier l'équipe" href={`/team/${id}/edit`}>
                <PencilIcon className="size-4" />
              </Link>
            )}
          </div>
          <p>{team.data.clanDescription ?? "Aucune description."}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          {typeof team.data.score === "number" && (
            <StatBadge
              icon={TrophyIcon}
              label="Score"
              value={team.data.score}
            />
          )}
          <StatBadge
            icon={UsersIcon}
            label="Membres"
            value={`${String(team.data.memberCount)}/${String(MAX_TEAM_MEMBERS)}`}
          />
        </div>
      </section>
      <TeamActions
        error={error}
        inviteCode={inviteCode}
        isChief={isChief}
        members={members.data.member}
        myClanId={myTeam.data.clanId}
        onTeamChange={onTeamChange}
        setError={setError}
        setInviteCode={setInviteCode}
        team={team.data}
        teamId={id}
      />
      <TeamMemberList members={members.data.member} />
    </Dialog>
  );
}

export default TeamDetailPage;
