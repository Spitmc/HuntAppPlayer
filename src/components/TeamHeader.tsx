import { BellIcon } from "lucide-react";

function TeamHeader() {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-2xl">Équipe</h1>
      <button aria-label="Notifications" type="button">
        <BellIcon className="size-6" />
      </button>
    </div>
  );
}

export default TeamHeader;
