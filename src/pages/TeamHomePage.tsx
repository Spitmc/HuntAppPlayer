import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { MyTeam } from "../types/Team.ts";
import TeamChatPage from "./TeamChatPage.tsx";
import TeamListPage from "./TeamListPage.tsx";

function TeamHomePage() {
  const myTeam = useFetch<MyTeam>("/api/me/clan");

  if (myTeam.status === "loading") {
    return <StatusMessage isLoading>Chargement…</StatusMessage>;
  }

  if (myTeam.status === "error") {
    return (
      <StatusMessage onRetry={myTeam.retry}>
        Impossible de charger votre équipe.
      </StatusMessage>
    );
  }

  return myTeam.data.clanId === null ? (
    <TeamListPage />
  ) : (
    <TeamChatPage teamId={myTeam.data.clanId} />
  );
}

export default TeamHomePage;
