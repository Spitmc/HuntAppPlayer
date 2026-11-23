import { LogOutIcon, SettingsIcon } from "lucide-react";
import { Link, Redirect, useLocation } from "wouter";
import { ApiError } from "../api/fetchJson.ts";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import RunModeBadge from "../components/RunModeBadge.tsx";
import ScoreSection from "../components/ScoreSection.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { ProfileRun } from "../types/Run.ts";
import type { Me } from "../types/User.ts";
import { formatDifficulty } from "../utils/formatDifficulty.ts";
import { formatDuration } from "../utils/formatDuration.ts";

function getDurationMinutes(run: ProfileRun): number {
  if (run.endedAt === null) {
    return 0;
  }

  return Math.round(
    (new Date(run.endedAt).getTime() - new Date(run.startedAt).getTime()) /
      60000,
  );
}

function isUnauthorized(error: Error | null): boolean {
  return error instanceof ApiError && error.status === 401;
}

function ProfilePage() {
  const [, setLocation] = useLocation(),
    me = useFetch<Me>("/api/me"),
    runs = useFetch<ProfileRun[]>("/api/me/runs"),
    handleLogout = () => {
      localStorage.removeItem("jwt_token");
      setLocation("/login");
    };

  if (isUnauthorized(me.error) || isUnauthorized(runs.error)) {
    localStorage.removeItem("jwt_token");
    return <Redirect to="/login" />;
  }

  if (me.status === "loading" || runs.status === "loading") {
    return <StatusMessage isLoading>Chargement du profil…</StatusMessage>;
  }

  if (me.status === "error" || runs.status === "error") {
    return (
      <StatusMessage
        onRetry={() => {
          me.retry();
          runs.retry();
        }}
      >
        Impossible de charger le profil.
      </StatusMessage>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">Info profil</h1>
        <button
          className="flex items-center gap-1 rounded-lg bg-black px-3 py-1 text-sm text-white"
          type="button"
        >
          <SettingsIcon className="size-4" />
          Paramètres
        </button>
      </div>
      <section className="flex flex-col gap-3 rounded-2xl border p-4">
        <p className="text-2xl">{me.data.nickname}</p>
        <p className="text-lg">
          {me.data.lastName} {me.data.firstName}
        </p>
        <div className="flex gap-4">
          <Link
            className="flex-1 rounded-lg bg-black py-1 text-center text-white"
            href="/friends"
          >
            Amis
          </Link>
          <Link
            className="flex-1 rounded-lg bg-black py-1 text-center text-white"
            href="/messages"
          >
            Messages
          </Link>
        </div>
        <button
          className="flex items-center justify-center gap-1 rounded-lg border border-red-700 py-1 text-red-700"
          onClick={handleLogout}
          type="button"
        >
          <LogOutIcon className="size-4" />
          Se déconnecter
        </button>
      </section>
      <h2 className="text-2xl">Historique des chasses</h2>
      {runs.data.length === 0 && (
        <StatusMessage>Aucune chasse terminée pour le moment.</StatusMessage>
      )}
      <ul className="flex flex-col gap-3">
        {runs.data.map((run) => (
          <li className="flex overflow-hidden rounded-2xl border" key={run.id}>
            <ImagePlaceholder className="w-28 shrink-0 border-r" />
            <div className="flex min-w-0 flex-col p-3 text-sm">
              <h3 className="truncate text-base font-bold">{run.hunt.title}</h3>
              <RunModeBadge isTeamRun={run.teamRun} />
              {run.endedAt !== null && (
                <p>
                  Terminé le :{" "}
                  {new Date(run.endedAt).toLocaleDateString("fr-FR")}
                </p>
              )}
              <p>Temps : {formatDuration(getDurationMinutes(run))}</p>
              <p>Score : {run.finalScore ?? 0} points</p>
              <p>Difficulté : {formatDifficulty(run.hunt.difficulty)}</p>
              <p>Nb. d'énigmes : {run.hunt.riddleCount}</p>
            </div>
          </li>
        ))}
      </ul>
      <ScoreSection />
    </>
  );
}

export default ProfilePage;
