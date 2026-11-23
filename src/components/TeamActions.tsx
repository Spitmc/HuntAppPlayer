import { useState } from "react";
import { useLocation } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import type { Team } from "../types/Team.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

interface TeamActionsProps {
  error: string;
  inviteCode: string;
  myClanId: null | number;
  onTeamChange: () => void;
  setError: (error: string) => void;
  setInviteCode: (inviteCode: string) => void;
  team: Team;
  teamId: string;
}

function TeamActions({
  error,
  inviteCode,
  myClanId,
  onTeamChange,
  setError,
  setInviteCode,
  team,
  teamId,
}: TeamActionsProps) {
  const [, setLocation] = useLocation(),
    [isSending, setIsSending] = useState(false),
    hasOtherTeam = myClanId !== null && myClanId !== team.id,
    isFull = team.memberCount >= MAX_TEAM_MEMBERS,
    isMember = myClanId === team.id,
    needsCode = team.clanJoinMode === "CLAN_INVITE",
    runAction = (
      path: string,
      body: Record<string, string>,
      fallbackMessage: string,
    ) => {
      setError("");
      setIsSending(true);
      sendJson(path, body)
        .then(() => {
          setLocation("/team");
          onTeamChange();
        })
        .catch((actionError: unknown) => {
          setError(
            actionError instanceof Error
              ? actionError.message
              : fallbackMessage,
          );
          setIsSending(false);
        });
    };

  return (
    <>
      {isMember && typeof team.clanInviteCode === "string" && (
        <p className="text-sm">
          Code d'invitation : <strong>{team.clanInviteCode}</strong>
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        <h3>Liste des membres</h3>
        {isMember && (
          <button
            className="rounded border border-red-700 px-3 py-1 text-sm text-red-700 disabled:opacity-50"
            disabled={isSending}
            onClick={() => {
              runAction(
                `/api/clans/${teamId}/leave`,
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
            disabled={isFull || isSending}
            onClick={() => {
              runAction(
                `/api/clans/${teamId}/join`,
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
    </>
  );
}

export default TeamActions;
