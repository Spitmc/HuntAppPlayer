import { TrophyIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import Dialog from "../components/Dialog.tsx";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { MyTeam, Team, TeamMember } from "../types/Team.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

const TITLE = "Détails de l'équipe";

function TeamDetailPage() {
  const { id } = useParams<{ id: string }>(),
    [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [inviteCode, setInviteCode] = useState(""),
    members = useFetch<Collection<TeamMember>>(`/api/clans/${id}/members`),
    myTeam = useFetch<MyTeam>("/api/me/clan"),
    team = useFetch<Team>(`/api/clans/${id}`),
    runAction = (
      path: string,
      body: Record<string, string>,
      fallbackMessage: string,
    ) => {
      setError("");
      sendJson(path, body)
        .then(() => {
          setLocation("/team");
        })
        .catch((actionError: unknown) => {
          setError(
            actionError instanceof Error
              ? actionError.message
              : fallbackMessage,
          );
        });
    };

  if (
    team.status === "loading" ||
    members.status === "loading" ||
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
    myTeam.status === "error"
  ) {
    return (
      <Dialog closeHref="/team" title={TITLE}>
        <StatusMessage
          onRetry={() => {
            team.retry();
            members.retry();
            myTeam.retry();
          }}
        >
          Équipe introuvable.
        </StatusMessage>
      </Dialog>
    );
  }

  const detail = team.data,
    hasOtherTeam =
      myTeam.data.clanId !== null && myTeam.data.clanId !== detail.id,
    isFull = detail.memberCount >= MAX_TEAM_MEMBERS,
    isMember = myTeam.data.clanId === detail.id,
    needsCode = detail.clanJoinMode === "CLAN_INVITE",
    sortedMembers = [...members.data.member].sort(
      (first, second) => (second.score ?? 0) - (first.score ?? 0),
    );

  return (
    <Dialog closeHref="/team" title={TITLE}>
      <section className="flex justify-between gap-3 rounded-2xl border-2 p-3">
        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="truncate text-sm font-bold">{detail.clanName}</h3>
          <p>{detail.clanDescription ?? "Aucune description."}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          {typeof detail.score === "number" && (
            <StatBadge icon={TrophyIcon} label="Score" value={detail.score} />
          )}
          <StatBadge
            icon={UsersIcon}
            label="Membres"
            value={`${String(detail.memberCount)}/${String(MAX_TEAM_MEMBERS)}`}
          />
        </div>
      </section>
      {isMember && typeof detail.clanInviteCode === "string" && (
        <p className="text-sm">
          Code d'invitation : <strong>{detail.clanInviteCode}</strong>
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        <h3>Liste des membres</h3>
        {isMember && (
          <button
            className="rounded border border-red-700 px-3 py-1 text-sm text-red-700"
            onClick={() => {
              runAction(
                `/api/clans/${id}/leave`,
                {},
                "Impossible de quitter l'équipe.",
              );
            }}
            type="button"
          >
            Quitter
          </button>
        )}
        {!isMember && !hasOtherTeam && (
          <button
            className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-50"
            disabled={isFull}
            onClick={() => {
              runAction(
                `/api/clans/${id}/join`,
                needsCode ? { clanInviteCode: inviteCode.trim() } : {},
                "Impossible de rejoindre l'équipe.",
              );
            }}
            type="button"
          >
            {isFull ? "Complète" : "Rejoindre"}
          </button>
        )}
      </div>
      {hasOtherTeam && (
        <p className="text-sm">Vous faites déjà partie d'une équipe.</p>
      )}
      {!isMember && !hasOtherTeam && needsCode && (
        <input
          aria-label="Code d'invitation"
          className="rounded border px-2 py-1"
          maxLength={20}
          onChange={(event) => {
            setInviteCode(event.target.value);
          }}
          placeholder="Code d'invitation"
          type="text"
          value={inviteCode}
        />
      )}
      {error !== "" && <p className="text-sm text-red-700">{error}</p>}
      <ol className="flex flex-col divide-y rounded-2xl border-2">
        {sortedMembers.map((member, index) => (
          <li className="flex items-center gap-3 p-2" key={member.userId}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded border">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 truncate font-bold">
              {member.userNickname}
              {member.clanRole === "CLAN_CHIEF" && (
                <span className="ml-1 text-xs font-normal">(chef)</span>
              )}
            </span>
            {typeof member.score === "number" && (
              <StatBadge icon={TrophyIcon} label="Score" value={member.score} />
            )}
          </li>
        ))}
      </ol>
    </Dialog>
  );
}

export default TeamDetailPage;
