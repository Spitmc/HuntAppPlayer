import { CircleMinusIcon, MapIcon, TargetIcon, TimerIcon } from "lucide-react";
import { useFetch } from "../hooks/useFetch.ts";
import type { RankingEntry, ScoreData } from "../types/Score.ts";
import { formatDuration } from "../utils/formatDuration.ts";
import StatusMessage from "./StatusMessage.tsx";

function formatRank(position: number): string {
  if (position === 1) {
    return "1er";
  }

  return `${String(position)}e`;
}

function ScoreRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  return (
    <tr className={isMe ? "bg-gray-300 font-bold" : ""}>
      <td className="border p-2">{formatRank(entry.position)}</td>
      <td className="border p-2">
        {entry.nickname}
        {isMe && " (vous)"}
      </td>
      <td className="border p-2">{entry.score}</td>
      <td className="border p-2">{entry.completedHunts}</td>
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
      <h2 className="text-2xl">Classement général</h2>
      <table className="w-full border-collapse text-center text-sm">
        <thead>
          <tr>
            <th className="border p-2">Rang</th>
            <th className="border p-2">Nom</th>
            <th className="border p-2">Score</th>
            <th className="border p-2">Chasses terminées</th>
          </tr>
        </thead>
        <tbody>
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
      <h2 className="text-2xl">Vos statistiques</h2>
      <ul className="flex flex-wrap gap-3">
        {statItems.map((stat) => (
          <li
            className="flex w-[calc(50%-0.375rem)] items-center gap-2 rounded-2xl border p-3"
            key={stat.label}
          >
            <stat.icon className="size-8 shrink-0" />
            <div className="flex min-w-0 flex-col">
              <span className="text-sm">{stat.label}</span>
              <span className="font-bold">{stat.value}</span>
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
