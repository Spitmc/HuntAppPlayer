import { BellIcon, XIcon } from "lucide-react";
import type { FetchResult } from "../hooks/useFetch.ts";
import type { FriendRequests } from "../types/Friend.ts";
import FriendActionButton from "./FriendActionButton.tsx";
import StatusMessage from "./StatusMessage.tsx";

interface NotificationPanelProps {
  onChange: () => void;
  onClose: () => void;
  requests: FetchResult<FriendRequests>;
}

function NotificationPanelContent({
  onChange,
  requests,
}: Omit<NotificationPanelProps, "onClose">) {
  if (requests.status === "loading") {
    return (
      <StatusMessage isLoading>Chargement des notifications…</StatusMessage>
    );
  }

  if (requests.status === "error") {
    return (
      <StatusMessage onRetry={onChange}>
        Impossible de charger les notifications.
      </StatusMessage>
    );
  }

  const { received } = requests.data;

  if (received.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-center text-ink/60">
        <BellIcon className="size-7 text-secondary/40" strokeWidth={1.5} />
        <p className="text-sm">Aucune notification pour le moment.</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {received.map((request) => (
        <li
          className="flex flex-col gap-2.5 rounded-2xl border border-secondary/20 bg-white p-3 shadow-sm"
          key={request.id}
        >
          <p className="text-sm text-ink">
            <span className="font-semibold">{request.user.nickname}</span> vous
            a envoyé une demande d'ami.
          </p>
          <div className="flex items-center justify-end gap-2">
            <FriendActionButton
              method="PATCH"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}/decline`}
              variant="danger"
            >
              Refuser
            </FriendActionButton>
            <FriendActionButton
              method="PATCH"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}/accept`}
              variant="primary"
            >
              Accepter
            </FriendActionButton>
          </div>
        </li>
      ))}
    </ul>
  );
}

function NotificationPanel({
  onChange,
  onClose,
  requests,
}: NotificationPanelProps) {
  return (
    <>
      <button
        aria-label="Fermer les notifications"
        className="fixed inset-0 z-40"
        onClick={onClose}
        type="button"
      />
      <aside
        aria-label="Notifications"
        className="absolute top-full right-0 z-50 mt-2 flex max-h-[70dvh] w-full flex-col overflow-hidden rounded-2xl border border-secondary/25 bg-[color-mix(in_srgb,var(--color-accent)_25%,white)] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-secondary/20 px-4 py-3">
          <h2 className="text-base font-bold tracking-tight text-ink">
            Notifications
          </h2>
          <button
            aria-label="Fermer"
            className="flex size-8 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
            onClick={onClose}
            type="button"
          >
            <XIcon className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-3">
          <NotificationPanelContent onChange={onChange} requests={requests} />
        </div>
      </aside>
    </>
  );
}

export default NotificationPanel;
