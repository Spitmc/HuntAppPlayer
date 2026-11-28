import { useParams } from "wouter";
import Dialog from "../components/Dialog.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Team } from "../types/Team.ts";
import TeamFormPage from "./TeamFormPage.tsx";

const TITLE = "Modifiez votre équipe";

interface TeamEditPageProps {
  onTeamChange: () => void;
}

function TeamEditPage({ onTeamChange }: TeamEditPageProps) {
  const { id } = useParams<{ id: string }>(),
    team = useFetch<Team>(`/api/clans/${id}`);

  if (team.status === "loading") {
    return (
      <Dialog closeHref={`/team/${id}`} title={TITLE}>
        <StatusMessage isLoading>Chargement…</StatusMessage>
      </Dialog>
    );
  }

  if (team.status === "error") {
    return (
      <Dialog closeHref={`/team/${id}`} title={TITLE}>
        <StatusMessage onRetry={team.retry}>Équipe introuvable.</StatusMessage>
      </Dialog>
    );
  }

  return <TeamFormPage onTeamChange={onTeamChange} team={team.data} />;
}

export default TeamEditPage;
