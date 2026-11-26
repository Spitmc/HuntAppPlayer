import type { LucideIcon } from "lucide-react";

interface StatBadgeProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
}

function StatBadge({ icon: Icon, label, value }: StatBadgeProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent/50 px-3 py-1 text-sm font-semibold text-ink">
      <Icon aria-hidden className="size-5 shrink-0" />
      {value}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export default StatBadge;
