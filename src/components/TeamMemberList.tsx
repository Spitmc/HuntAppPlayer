import { CrownIcon, TrophyIcon } from "lucide-react";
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
    <ol className="flex flex-col divide-y divide-secondary/15 overflow-hidden rounded-2xl border border-secondary/20 bg-white shadow-sm">
      {sortedMembers.map((member, index) => (
        <li
          className="flex items-center gap-3 px-3.5 py-2.5"
          key={member.userId}
        >
          <span
            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${index === 0 ? "bg-primary text-white" : "bg-accent/50 text-ink"}`}
          >
            {index + 1}
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className="truncate text-sm font-semibold text-ink">
              {member.userNickname}
            </span>
            {member.clanRole === "CLAN_CHIEF" && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary-dark">
                <CrownIcon aria-hidden className="size-3" />
                Chef
              </span>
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
