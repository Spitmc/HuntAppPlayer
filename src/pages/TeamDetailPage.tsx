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
  myTeam: FetchResult<MyTeam> & { retry: () => void };
  onTeamChange: () => void;
}

interface TeamCardProps {
  isChief: boolean;
  team: Team;
}

function TeamCard({ isChief, team }: TeamCardProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-secondary/20 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary-dark uppercase"
        >
          {team.clanName.charAt(0)}
        </span>
        <h3 className="min-w-0 flex-1 truncate text-lg leading-snug font-bold text-ink">
          {team.clanName}
        </h3>
        {isChief && (
          <Link
            aria-label="Modifier l'équipe"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
            href={`/team/${String(team.id)}/edit`}
          >
            <PencilIcon className="size-4" />
          </Link>
        )}
      </div>
      <p className="text-sm leading-relaxed text-ink/85">
        {team.clanDescription ?? "Aucune description."}
      </p>
      <div className="flex flex-wrap gap-2">
        {typeof team.score === "number" && (
          <StatBadge icon={TrophyIcon} label="Score" value={team.score} />
        )}
        <StatBadge
          icon={UsersIcon}
          label="Membres"
          value={`${String(team.memberCount)}/${String(MAX_TEAM_MEMBERS)}`}
        />
      </div>
    </section>
  );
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
      <TeamCard isChief={isChief} team={team.data} />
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
