import {
  CalendarIcon,
  ClockIcon,
  LogOutIcon,
  MessageCircleIcon,
  PuzzleIcon,
  SettingsIcon,
  StarIcon,
  TrophyIcon,
  UsersIcon,
} from "lucide-react";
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

const CARD = "rounded-2xl border border-secondary/20 bg-white shadow-sm",
  LINK_BUTTON =
    "flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]",
  PILL =
    "inline-flex items-center gap-1 rounded-full bg-accent/50 px-2.5 py-0.5 text-ink";

interface ProfileCardProps {
  me: Me;
  onLogout: () => void;
}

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

function ProfileCard({ me, onLogout }: ProfileCardProps) {
  return (
    <section className={`flex flex-col gap-4 p-4 ${CARD}`}>
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-primary-dark uppercase"
        >
          {me.nickname.charAt(0)}
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="truncate text-xl font-bold text-ink">{me.nickname}</p>
          <p className="truncate text-sm text-ink/75">
            {me.lastName} {me.firstName}
          </p>
        </div>
      </div>
      <div className="flex gap-2.5">
        <Link className={LINK_BUTTON} href="/friends">
          <UsersIcon aria-hidden className="size-4" />
          Amis
        </Link>
        <Link className={LINK_BUTTON} href="/messages">
          <MessageCircleIcon aria-hidden className="size-4" />
          Messages
        </Link>
      </div>
      <button
        className="flex items-center justify-center gap-2 rounded-xl bg-red-100 px-4 py-3 text-sm font-semibold text-red-700 transition-transform active:scale-[0.98]"
        onClick={onLogout}
        type="button"
      >
        <LogOutIcon aria-hidden className="size-4" />
        Se déconnecter
      </button>
    </section>
  );
}

function RunHistoryItem({ run }: { run: ProfileRun }) {
  return (
    <li className={`flex items-start gap-3.5 p-3.5 ${CARD}`}>
      <ImagePlaceholder className="size-16 shrink-0 overflow-hidden rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold text-ink">
            {run.hunt.title}
          </h3>
          <p className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary-dark">
            <TrophyIcon aria-hidden className="size-3.5" />
            {run.finalScore ?? 0} pts
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <RunModeBadge isTeamRun={run.teamRun} />
          <span className={PILL}>
            <StarIcon aria-hidden className="size-3.5" />
            {formatDifficulty(run.hunt.difficulty)}
          </span>
          <span className={PILL}>
            <ClockIcon aria-hidden className="size-3.5" />
            {formatDuration(getDurationMinutes(run))}
          </span>
          <span className={PILL}>
            <PuzzleIcon aria-hidden className="size-3.5" />
            {run.hunt.riddleCount} énigmes
          </span>
        </div>
        {run.endedAt !== null && (
          <p className="flex items-center gap-1 text-xs text-ink/70">
            <CalendarIcon aria-hidden className="size-3.5" />
            Terminée le {new Date(run.endedAt).toLocaleDateString("fr-FR")}
          </p>
        )}
      </div>
    </li>
  );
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
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Mon profil
        </h1>
        <button
          aria-label="Paramètres"
          className="flex size-9 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
          type="button"
        >
          <SettingsIcon className="size-5" />
        </button>
      </div>
      <ProfileCard me={me.data} onLogout={handleLogout} />
      <h2 className="text-lg font-bold text-ink">Historique des chasses</h2>
      {runs.data.length === 0 ? (
        <section
          className={`flex flex-col items-center gap-4 px-6 py-10 text-center ${CARD}`}
        >
          <p className="text-sm text-ink/75">
            Aucune chasse terminée pour le moment.
          </p>
          <Link
            className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
            href="/hunts"
          >
            Trouver une chasse
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {runs.data.map((run) => (
            <RunHistoryItem key={run.id} run={run} />
          ))}
        </ul>
      )}
      <ScoreSection />
    </>
  );
}

export default ProfilePage;
