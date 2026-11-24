import { useState } from "react";
import { useLocation } from "wouter";
import { errorMessage } from "../api/errorMessage.ts";
import { sendJson } from "../api/sendJson.ts";
import type { Team, TeamMember } from "../types/Team.ts";
import { MAX_TEAM_MEMBERS } from "../utils/teamLimits.ts";

interface TeamActionsProps {
  error: string;
  inviteCode: string;
  isChief: boolean;
  members: TeamMember[];
  myClanId: null | number;
  onTeamChange: () => void;
  setError: (error: string) => void;
  setInviteCode: (inviteCode: string) => void;
  team: Team;
  teamId: string;
}

type RunAction = (
  path: string,
  body: Record<string, number | string>,
  fallbackMessage: string,
) => void;

// Sends a join, leave or transfer request, then goes back to the team page
function useTeamAction(
  onTeamChange: () => void,
  setError: (error: string) => void,
): [boolean, RunAction] {
  const [, setLocation] = useLocation(),
    [isSending, setIsSending] = useState(false),
    runAction: RunAction = (path, body, fallbackMessage) => {
      setError("");
      setIsSending(true);
      sendJson(path, body)
        .then(() => {
          setLocation("/team");
          onTeamChange();
        })
        .catch((actionError: unknown) => {
          setError(errorMessage(actionError, fallbackMessage));
          setIsSending(false);
        });
    };

  return [isSending, runAction];
}

interface ConfirmButtonProps {
  isSending: boolean;
  label: string;
  onConfirm: () => void;
  question: string;
}

// Takes a second click, for actions that cannot be undone
function ConfirmButton({
  isSending,
  label,
  onConfirm,
  question,
}: ConfirmButtonProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  if (!isConfirming) {
    return (
      <button
        className="rounded border border-red-700 px-3 py-1 text-sm text-red-700"
        onClick={() => {
          setIsConfirming(true);
        }}
        type="button"
      >
        {label}
      </button>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 text-sm">
      <p>{question}</p>
      <div className="flex gap-3">
        <button
          className="rounded border px-3 py-1 disabled:opacity-50"
          disabled={isSending}
          onClick={() => {
            setIsConfirming(false);
          }}
          type="button"
        >
          Annuler
        </button>
        <button
          className="rounded bg-red-700 px-3 py-1 text-white disabled:opacity-50"
          disabled={isSending}
          onClick={onConfirm}
          type="button"
        >
          {label}
        </button>
      </div>
    </div>
  );
}

interface TransferControlProps {
  isSending: boolean;
  members: TeamMember[];
  runAction: RunAction;
  teamId: string;
}

function TransferControl({
  isSending,
  members,
  runAction,
  teamId,
}: TransferControlProps) {
  const [newChiefId, setNewChiefId] = useState(""),
    // The chief is the connected user: the team goes to one of the others
    otherMembers = members.filter((member) => member.clanRole !== "CLAN_CHIEF"),
    newChief = otherMembers.find(
      (member) => String(member.userId) === newChiefId,
    );

  if (otherMembers.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label="Nouveau chef"
        className="min-w-0 flex-1 rounded border px-2 py-1"
        onChange={(event) => {
          setNewChiefId(event.target.value);
        }}
        value={newChiefId}
      >
        <option value="">Léguer l'équipe à…</option>
        {otherMembers.map((member) => (
          <option key={member.userId} value={member.userId}>
            {member.userNickname}
          </option>
        ))}
      </select>
      {newChief && (
        <ConfirmButton
          isSending={isSending}
          label="Léguer"
          onConfirm={() => {
            runAction(
              `/api/clans/${teamId}/transfer`,
              { userId: newChief.userId },
              "Impossible de léguer l'équipe.",
            );
          }}
          question={`Léguer l'équipe à ${newChief.userNickname} ? Vous ne serez plus chef.`}
        />
      )}
    </div>
  );
}

function TeamActions({
  error,
  inviteCode,
  isChief,
  members,
  myClanId,
  onTeamChange,
  setError,
  setInviteCode,
  team,
  teamId,
}: TeamActionsProps) {
  const hasOtherTeam = myClanId !== null && myClanId !== team.id,
    isFull = team.memberCount >= MAX_TEAM_MEMBERS,
    isMember = myClanId === team.id,
    needsCode = team.clanJoinMode === "CLAN_INVITE",
    [isSending, runAction] = useTeamAction(onTeamChange, setError);

  return (
    <>
      {isMember && typeof team.clanInviteCode === "string" && (
        <p className="text-sm">
          Code d'invitation : <strong>{team.clanInviteCode}</strong>
        </p>
      )}
      {isChief && (
        <TransferControl
          isSending={isSending}
          members={members}
          runAction={runAction}
          teamId={teamId}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <h3>Liste des membres</h3>
        {isMember && (
          <ConfirmButton
            isSending={isSending}
            label="Quitter"
            // The chief can only leave when alone, and the team is then deleted
            question={
              team.memberCount === 1
                ? "Vous êtes le dernier membre : l'équipe sera supprimée."
                : "Quitter l'équipe ?"
            }
            onConfirm={() => {
              runAction(
                `/api/clans/${teamId}/leave`,
                {},
                "Impossible de quitter l'équipe.",
              );
            }}
          />
        )}
        {!isMember && !hasOtherTeam && (
          <button
            className="rounded bg-black px-3 py-1 text-sm text-white disabled:opacity-50"
            disabled={
              isFull || isSending || (needsCode && inviteCode.trim() === "")
            }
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
