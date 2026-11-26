import { BellIcon } from "lucide-react";

function TeamHeader() {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Équipe</h1>
      <button
        aria-label="Notifications"
        className="flex size-9 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
        type="button"
      >
        <BellIcon className="size-5" />
      </button>
    </div>
  );
}

export default TeamHeader;
