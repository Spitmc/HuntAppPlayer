import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { errorMessage } from "../api/errorMessage.ts";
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
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-ink">Type</span>
      <div className="flex items-center gap-2">
        <button
          aria-label="Type précédent"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-transform active:scale-95"
          onClick={() => {
            onChange(-1);
          }}
          type="button"
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <span
          aria-live="polite"
          className="flex-1 rounded-xl border border-secondary/30 bg-white py-2 text-center text-sm font-semibold text-ink"
        >
          {label}
        </span>
        <button
          aria-label="Type suivant"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-transform active:scale-95"
          onClick={() => {
            onChange(1);
          }}
          type="button"
        >
          <ChevronRightIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}

interface FormButtonsProps {
  backHref: string;
  isEditing: boolean;
  isSending: boolean;
}

function FormButtons({ backHref, isEditing, isSending }: FormButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Link
        className="rounded-xl border-2 border-primary bg-white px-5 py-3 text-center text-sm font-semibold text-primary-dark shadow-sm transition-transform active:scale-[0.98]"
        href={backHref}
      >
        Annuler
      </Link>
      <button
        className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
        disabled={isSending}
        type="submit"
      >
        {isEditing ? "Enregistrer" : "Créer"}
      </button>
    </div>
  );
}

interface TeamFormPageProps {
  onTeamChange: () => void;
  // Team to edit; without it, a new team is created
  team?: Team;
}

function TeamFormPage({ onTeamChange, team }: TeamFormPageProps) {
  const [, setLocation] = useLocation(),
    [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    [typeIndex, setTypeIndex] = useState(() =>
      Math.max(
        0,
        TEAM_TYPES.findIndex((type) => type.value === team?.clanJoinMode),
      ),
    ),
    teamType = TEAM_TYPES[typeIndex],
    backHref = team ? `/team/${String(team.id)}` : "/team",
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
        description = getFormString(formData, "description"),
        body = {
          // null clears the description of an edited team
          clanDescription: description === "" ? null : description,
          clanJoinMode: teamType.value,
          clanName: getFormString(formData, "name"),
        };

      (team
        ? sendJson<Team>(`/api/clans/${String(team.id)}`, body, "PATCH")
        : sendJson<Team>("/api/clans", body)
      )
        .then(() => {
          setLocation(backHref);
          onTeamChange();
        })
        .catch((sendError: unknown) => {
          setError(
            errorMessage(
              sendError,
              team
                ? "Impossible de modifier l'équipe."
                : "Impossible de créer l'équipe.",
            ),
          );
          setIsSending(false);
        });
    };

  return (
    <Dialog
      closeHref={backHref}
      title={team ? "Modifiez votre équipe" : "Créez votre équipe"}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
          Nom de l'équipe
          <input
            className="rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 text-sm font-normal text-ink placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            defaultValue={team?.clanName}
            maxLength={80}
            minLength={3}
            name="name"
            required
            type="text"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
          Description
          <textarea
            className="h-32 resize-none rounded-xl border border-secondary/30 bg-white px-3.5 py-2.5 text-sm font-normal text-ink placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
            defaultValue={team?.clanDescription ?? ""}
            maxLength={255}
            name="description"
          />
        </label>
        <TeamTypeSelector label={teamType.label} onChange={changeType} />
        {error !== "" && (
          <p className="rounded-xl bg-red-100 px-3.5 py-2 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <FormButtons
          backHref={backHref}
          isEditing={Boolean(team)}
          isSending={isSending}
        />
      </form>
    </Dialog>
  );
}

export default TeamFormPage;
