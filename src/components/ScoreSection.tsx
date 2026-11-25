import { CircleMinusIcon, MapIcon, TargetIcon, TimerIcon } from "lucide-react";
import { useFetch } from "../hooks/useFetch.ts";
import type { RankingEntry, ScoreData } from "../types/Score.ts";
import { formatDuration } from "../utils/formatDuration.ts";
import StatusMessage from "./StatusMessage.tsx";

const PODIUM_SIZE = 3;

function formatRank(position: number): string {
  if (position === 1) {
    return "1er";
  }

  return `${String(position)}e`;
}

function ScoreRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  return (
    <tr className={isMe ? "bg-primary/10 font-semibold" : ""}>
      <td className="px-3 py-2.5">
        <span
          className={`inline-flex size-8 items-center justify-center rounded-full text-xs font-bold ${entry.position <= PODIUM_SIZE ? "bg-primary text-white" : "bg-accent/50 text-ink"}`}
        >
          {formatRank(entry.position)}
        </span>
      </td>
      <td className="px-3 py-2.5 text-left">
        {entry.nickname}
        {isMe && (
          <span className="ml-1.5 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary-dark">
            vous
          </span>
        )}
      </td>
      <td className="px-3 py-2.5 font-bold text-primary-dark">{entry.score}</td>
      <td className="px-3 py-2.5">{entry.completedHunts}</td>
    </tr>
  );
}

function ScoreContent({ data }: { data: ScoreData }) {
  const { me, ranking, stats } = data,
    statItems = [
      {
        icon: TimerIcon,
        label: "Temps de jeu",
        value: formatDuration(stats.playMinutes),
      },
      {
        icon: CircleMinusIcon,
        label: "Total malus",
        value: formatDuration(stats.malusMinutes),
      },
      {
        icon: MapIcon,
        label: "Chasses inscrites",
        value: String(stats.huntCount),
      },
      {
        icon: TargetIcon,
        label: "Précision réponse",
        value: stats.precision === null ? "—" : `${String(stats.precision)} %`,
      },
    ];

  return (
    <>
      <h2 className="text-lg font-bold text-ink">Classement général</h2>
      <div className="overflow-x-auto rounded-2xl border border-secondary/20 bg-white shadow-sm">
        <table className="w-full border-collapse text-center text-sm text-ink">
          <thead className="border-b border-secondary/20 bg-accent/30 text-xs font-semibold text-ink/75">
            <tr>
              <th className="px-3 py-2.5">Rang</th>
              <th className="px-3 py-2.5 text-left">Nom</th>
              <th className="px-3 py-2.5">Score</th>
              <th className="px-3 py-2.5">Chasses terminées</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-secondary/15">
            {ranking.map((entry) => (
              <ScoreRow
                entry={entry}
                isMe={entry.position === me.position}
                key={entry.position}
              />
            ))}
            {me.position > ranking.length && <ScoreRow entry={me} isMe />}
          </tbody>
        </table>
      </div>
      <h2 className="text-lg font-bold text-ink">Vos statistiques</h2>
      <ul className="grid grid-cols-2 gap-3">
        {statItems.map((stat) => (
          <li
            className="flex items-center gap-3 rounded-2xl border border-secondary/20 bg-white p-3.5 shadow-sm"
            key={stat.label}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-dark">
              <stat.icon aria-hidden className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col">
              <span className="text-xs text-ink/70">{stat.label}</span>
              <span className="text-base font-bold text-ink">{stat.value}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function ScoreSection() {
  const score = useFetch<ScoreData>("/api/me/score");

  if (score.status === "loading") {
    return <StatusMessage isLoading>Chargement du classement…</StatusMessage>;
  }

  if (score.status === "error") {
    return (
      <StatusMessage onRetry={score.retry}>
        Impossible de charger le classement.
      </StatusMessage>
    );
  }

  return <ScoreContent data={score.data} />;
}

export default ScoreSection;
