import { UserIcon, UsersIcon } from "lucide-react";

interface RunModeBadgeProps {
  isTeamRun: boolean;
}

function RunModeBadge({ isTeamRun }: RunModeBadgeProps) {
  const Icon = isTeamRun ? UsersIcon : UserIcon;

  return (
    <span
      className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${isTeamRun ? "bg-primary/15 text-primary-dark" : "bg-accent/50 text-ink"}`}
    >
      <Icon aria-hidden className="size-3.5" />
      {isTeamRun ? "Équipe" : "Solo"}
    </span>
  );
}

export default RunModeBadge;
