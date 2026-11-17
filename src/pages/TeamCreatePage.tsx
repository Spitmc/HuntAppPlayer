import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import Dialog from "../components/Dialog.tsx";
import type { Team, TeamJoinMode } from "../types/Team.ts";

const TEAM_TYPES: { label: string; value: TeamJoinMode }[] = [
    { label: "Ouvert", value: "CLAN_OPEN" },
    { label: "Sur invitation", value: "CLAN_INVITE" },
  ],
  getFormString = (formData: FormData, key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value.trim() : "";
  };

interface TeamTypeSelectorProps {
  label: string;
  onChange: (step: number) => void;
}

function TeamTypeSelector({ label, onChange }: TeamTypeSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span>Type :</span>
      <button
        aria-label="Type précédent"
        className="rounded bg-black p-1 text-white"
        onClick={() => {
          onChange(-1);
        }}
        type="button"
      >
        <ChevronLeftIcon className="size-5" />
      </button>
      <span
        aria-live="polite"
        className="flex-1 rounded border py-1 text-center text-sm"
      >
        {label}
      </span>
      <button
        aria-label="Type suivant"
        className="rounded bg-black p-1 text-white"
        onClick={() => {
          onChange(1);
        }}
        type="button"
      >
        <ChevronRightIcon className="size-5" />
      </button>
    </div>
  );
}

interface TeamCreatePageProps {
  onTeamChange: () => void;
}

function TeamCreatePage({ onTeamChange }: TeamCreatePageProps) {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    [typeIndex, setTypeIndex] = useState(0),
    teamType = TEAM_TYPES[typeIndex],
    changeType = (step: number) => {
      setTypeIndex(
        (index) => (index + step + TEAM_TYPES.length) % TEAM_TYPES.length,
      );
    },
    handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      setError("");
      setIsSending(true);

      const formData = new FormData(event.currentTarget),
        description = getFormString(formData, "description");

      sendJson<Team>("/api/clans", {
        clanJoinMode: teamType.value,
        clanName: getFormString(formData, "name"),
        ...(description === "" ? {} : { clanDescription: description }),
      })
        .then(() => {
          setLocation("/team");
          onTeamChange();
        })
        .catch((createError: unknown) => {
          setError(
            createError instanceof Error
              ? createError.message
              : "Impossible de créer l'équipe.",
          );
          setIsSending(false);
        });
    };

  return (
    <Dialog closeHref="/team" title="Créez votre équipe">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex items-center gap-2">
          Nom de l'équipe :
          <input
            className="min-w-0 flex-1 rounded border px-2 py-1"
            maxLength={80}
            minLength={3}
            name="name"
            required
            type="text"
          />
        </label>
        <label className="flex flex-col gap-1">
          Description :
          <textarea
            className="h-32 rounded border px-2 py-1"
            maxLength={255}
            name="description"
          />
        </label>
        <TeamTypeSelector label={teamType.label} onChange={changeType} />
        {error !== "" && <p className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-between">
          <Link className="rounded bg-black px-4 py-1 text-white" href="/team">
            Annuler
          </Link>
          <button
            className="rounded bg-black px-4 py-1 text-white disabled:opacity-50"
            disabled={isSending}
            type="submit"
          >
            Créer
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export default TeamCreatePage;
