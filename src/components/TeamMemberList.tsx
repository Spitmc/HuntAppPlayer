import { TrophyIcon } from "lucide-react";
import type { TeamMember } from "../types/Team.ts";
import StatBadge from "./StatBadge.tsx";

interface TeamMemberListProps {
  members: TeamMember[];
}

function TeamMemberList({ members }: TeamMemberListProps) {
  const sortedMembers = [...members].sort(
    (first, second) => (second.score ?? 0) - (first.score ?? 0),
  );

  return (
    <ol className="flex flex-col divide-y rounded-2xl border-2">
      {sortedMembers.map((member, index) => (
        <li className="flex items-center gap-3 p-2" key={member.userId}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded border">
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 truncate font-bold">
            {member.userNickname}
            {member.clanRole === "CLAN_CHIEF" && (
              <span className="ml-1 text-xs font-normal">(chef)</span>
            )}
          </span>
          {typeof member.score === "number" && (
            <StatBadge icon={TrophyIcon} label="Score" value={member.score} />
          )}
        </li>
      ))}
    </ol>
  );
}

export default TeamMemberList;
