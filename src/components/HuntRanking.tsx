import { TrophyIcon, UsersIcon } from "lucide-react";
import { useFetch } from "../hooks/useFetch.ts";
import type { ClanRankingEntry, HuntScore } from "../types/Score.ts";

interface HuntRankingProps {
  huntId: number;
}

interface HuntRankingContentProps {
  data: HuntScore;
}

interface ClanRowProps {
  entry: ClanRankingEntry;
  isMine: boolean;
}

function ClanRow({ entry, isMine }: ClanRowProps) {
  return (
    <li
      className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${isMine ? "bg-gray-200 font-bold" : ""}`}
    >
      <span className="w-6 text-center">{entry.position}</span>
      <span className="min-w-0 flex-1 truncate">
        {entry.name}
        {isMine && " (vous)"}
      </span>
      <span className="flex items-center gap-1 text-xs">
        <UsersIcon aria-hidden className="size-4" />
        {entry.players}
        <span className="sr-only">joueurs</span>
      </span>
      <span className="flex items-center gap-1">
        <TrophyIcon aria-hidden className="size-4" />
        {entry.score}
      </span>
    </li>
  );
}

function HuntRankingContent({ data }: HuntRankingContentProps) {
  const { clans, minClanPlayers, myClan } = data,
    showMyClan =
      myClan !== null &&
      !clans.some((entry) => entry.position === myClan.position);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">Classement des équipes</h2>
      <p className="text-xs">
        Score d'une équipe = moyenne du meilleur score de chaque membre ayant
        joué en équipe, à partir de {minClanPlayers} joueurs.
      </p>
      {clans.length === 0 ? (
        <p className="text-sm">Aucune équipe classée pour le moment.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {clans.map((entry) => (
            <ClanRow
              entry={entry}
              isMine={entry.position === myClan?.position}
              key={entry.position}
            />
          ))}
          {showMyClan && <ClanRow entry={myClan} isMine />}
        </ol>
      )}
    </section>
  );
}

function HuntRanking({ huntId }: HuntRankingProps) {
  const score = useFetch<HuntScore>(`/api/hunts/${String(huntId)}/score`);

  return score.status === "success" ? (
    <HuntRankingContent data={score.data} />
  ) : null;
}

export default HuntRanking;
