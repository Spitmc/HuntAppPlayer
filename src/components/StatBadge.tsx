import type { LucideIcon } from "lucide-react";

interface StatBadgeProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
}

function StatBadge({ icon: Icon, label, value }: StatBadgeProps) {
  return (
    <span className="flex items-center gap-1">
      <Icon aria-hidden className="size-6 shrink-0" />
      <span className="min-w-14 rounded border px-1 text-center text-xs">
        {value}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

export default StatBadge;
