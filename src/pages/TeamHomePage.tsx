import { lazy, Suspense, useState } from "react";
import { Route, Switch, useRoute } from "wouter";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { MyTeam } from "../types/Team.ts";
import TeamChatPage from "./TeamChatPage.tsx";
import TeamListPage from "./TeamListPage.tsx";

const TeamDetailPage = lazy(() => import("./TeamDetailPage.tsx")),
  TeamEditPage = lazy(() => import("./TeamEditPage.tsx")),
  TeamFormPage = lazy(() => import("./TeamFormPage.tsx"));

/**
 * Handles /team, /team/new, /team/:id and /team/:id/edit together, so the team list stays
 * mounted (and is not loaded again) while a dialog opens and closes over it.
 */
function TeamHomePage() {
  const [isHome] = useRoute("/team"),
    [listVersion, setListVersion] = useState(0),
    myTeam = useFetch<MyTeam>("/api/me/clan"),
    hasNoTeam = myTeam.status === "success" && myTeam.data.clanId === null,
    // After creating, joining or leaving a team, both pieces of data are outdated.
    refreshTeams = () => {
      myTeam.retry();
      setListVersion((version) => version + 1);
    };

  return (
    <>
      {isHome && myTeam.status === "loading" && (
        <StatusMessage isLoading>Chargement…</StatusMessage>
      )}
      {isHome && myTeam.status === "error" && (
        <StatusMessage onRetry={myTeam.retry}>
          Impossible de charger votre équipe.
        </StatusMessage>
      )}
      {isHome && myTeam.status === "success" && myTeam.data.clanId !== null && (
        <TeamChatPage teamId={myTeam.data.clanId} />
      )}
      {(!isHome || hasNoTeam) && <TeamListPage key={listVersion} />}
      <Suspense>
        <Switch>
          <Route path="/team/new">
            <TeamFormPage onTeamChange={refreshTeams} />
          </Route>
          <Route path="/team/:id/edit">
            <TeamEditPage onTeamChange={refreshTeams} />
          </Route>
          <Route path="/team/:id">
            <TeamDetailPage myTeam={myTeam} onTeamChange={refreshTeams} />
          </Route>
        </Switch>
      </Suspense>
    </>
  );
}

export default TeamHomePage;
