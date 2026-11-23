import type { LucideIcon } from "lucide-react";

interface StatBadgeProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
}

function StatBadge({ icon: Icon, label, value }: StatBadgeProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/50 px-2.5 py-0.5 text-xs font-semibold text-ink">
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {value}
      <span className="sr-only">{label}</span>
    </span>
  );
}

export default StatBadge;
