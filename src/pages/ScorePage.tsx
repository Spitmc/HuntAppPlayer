import { CircleMinusIcon, MapIcon, TargetIcon, TimerIcon } from "lucide-react";
import { formatDuration } from "../utils/formatDuration.ts";

/**
 * fake data until the page is connected to the API.
 */
const data = {
  currentUser: { name: "Nom", position: 1055, score: 210, wonHunts: 1 },
  ranking: [
    { name: "Aventurier42", position: 1, score: 1520, wonHunts: 12 },
    { name: "Chasseuse", position: 2, score: 1340, wonHunts: 10 },
    { name: "Explorateur", position: 3, score: 1275, wonHunts: 9 },
    { name: "Globetrotteur", position: 4, score: 1190, wonHunts: 8 },
  ],
  stats: [
    { icon: TimerIcon, label: "Temps de jeu", value: formatDuration(1455) },
    { icon: CircleMinusIcon, label: "Total malus", value: formatDuration(34) },
    { icon: MapIcon, label: "Chasses inscrites", value: "18" },
    { icon: TargetIcon, label: "Précision réponse", value: "88 %" },
  ],
};

/**
 * Converts a position into a rank: 1 gives "1er", 2 gives "2e".
 */
function formatRank(position: number): string {
  if (position === 1) {
    return "1er";
  }

  return `${String(position)}e`;
}

function ScorePage() {
  return (
    <>
      <h1 className="text-2xl">Classement général</h1>
      <table className="w-full border-collapse text-center text-sm">
        <thead>
          <tr>
            <th className="border p-2">Rang</th>
            <th className="border p-2">Nom</th>
            <th className="border p-2">Score</th>
            <th className="border p-2">Chasses gagnées</th>
          </tr>
        </thead>
        <tbody>
          {data.ranking.map((player) => (
            <tr key={player.position}>
              <td className="border p-2">{formatRank(player.position)}</td>
              <td className="border p-2">{player.name}</td>
              <td className="border p-2">{player.score}</td>
              <td className="border p-2">{player.wonHunts}</td>
            </tr>
          ))}
          <tr className="bg-gray-300 font-bold">
            <td className="border p-2">
              {formatRank(data.currentUser.position)}
            </td>
            <td className="border p-2">{data.currentUser.name} (vous)</td>
            <td className="border p-2">{data.currentUser.score}</td>
            <td className="border p-2">{data.currentUser.wonHunts}</td>
          </tr>
        </tbody>
      </table>
      <h2 className="text-2xl">Vos statistiques</h2>
      <ul className="flex flex-wrap gap-3">
        {data.stats.map((stat) => (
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

export default ScorePage;
