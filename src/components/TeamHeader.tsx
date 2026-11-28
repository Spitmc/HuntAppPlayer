import { BellIcon } from "lucide-react";
import { useState } from "react";
import { useFetch } from "../hooks/useFetch.ts";
import type { FriendRequests } from "../types/Friend.ts";
import NotificationPanel from "./NotificationPanel.tsx";

function TeamHeader() {
  const [isOpen, setIsOpen] = useState(false),
    requests = useFetch<FriendRequests>("/api/me/friend_requests"),
    unreadCount =
      requests.status === "success" ? requests.data.received.length : 0;

  function handleRequestsChange() {
    requests.retry();
    window.dispatchEvent(new Event("friend-requests-changed"));
  }

  return (
    <div className="relative flex items-center justify-between">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Équipe</h1>
      <button
        aria-expanded={isOpen}
        aria-label="Notifications"
        className="relative flex size-9 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
        onClick={() => {
          setIsOpen((open) => !open);
        }}
        type="button"
      >
        <BellIcon className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-[11px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <NotificationPanel
          onChange={handleRequestsChange}
          onClose={() => {
            setIsOpen(false);
          }}
          requests={requests}
        />
      )}
    </div>
  );
}

export default TeamHeader;
