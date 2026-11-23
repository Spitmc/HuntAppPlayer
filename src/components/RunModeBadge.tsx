import { UserIcon, UsersIcon } from "lucide-react";

interface RunModeBadgeProps {
  isTeamRun: boolean;
}

function RunModeBadge({ isTeamRun }: RunModeBadgeProps) {
  const Icon = isTeamRun ? UsersIcon : UserIcon;

  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-full border px-2 text-xs">
      <Icon aria-hidden className="size-3" />
      {isTeamRun ? "Équipe" : "Solo"}
    </span>
  );
}

export default RunModeBadge;
