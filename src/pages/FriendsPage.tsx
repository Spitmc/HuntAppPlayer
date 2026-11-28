import { MessageCircleIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";
import FriendActionButton from "../components/FriendActionButton.tsx";
import FriendSearch from "../components/FriendSearch.tsx";
import PlayerAvatar from "../components/PlayerAvatar.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { type FetchResult, useFetch } from "../hooks/useFetch.ts";
import type { Friend, FriendRequest, FriendRequests } from "../types/Friend.ts";

const LIST =
    "flex flex-col divide-y divide-secondary/15 overflow-hidden rounded-2xl border border-secondary/20 bg-white shadow-sm",
  ROW = "flex items-center gap-3 px-3.5 py-3",
  NAME = "min-w-0 flex-1 truncate text-sm font-semibold text-ink";

interface SectionProps {
  children: ReactNode;
  count: number;
  title: string;
}

function Section({ children, count, title }: SectionProps) {
  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
        {title}
        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary-dark">
          {count}
        </span>
      </h2>
      {children}
    </section>
  );
}

interface FriendListProps {
  friends: Friend[];
  onChange: () => void;
}

function FriendList({ friends, onChange }: FriendListProps) {
  if (friends.length === 0) {
    return (
      <p className="rounded-2xl border border-secondary/20 bg-white px-4 py-6 text-center text-sm text-ink/75 shadow-sm">
        Vous n'avez pas encore d'amis. Cherchez un joueur par son pseudo !
      </p>
    );
  }

  return (
    <ul className={LIST}>
      {friends.map((friendship) => (
        <li className={ROW} key={friendship.id}>
          <PlayerAvatar nickname={friendship.friend.nickname} />
          <span className={NAME}>{friendship.friend.nickname}</span>
          <Link
            aria-label={`Écrire à ${friendship.friend.nickname}`}
            className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-dark transition-transform active:scale-95"
            href={`/messages/${String(friendship.friend.id)}`}
          >
            <MessageCircleIcon className="size-4" />
          </Link>
          <FriendActionButton
            method="DELETE"
            onDone={onChange}
            path={`/api/be_friends/${String(friendship.id)}`}
            variant="danger"
          >
            Retirer
          </FriendActionButton>
        </li>
      ))}
    </ul>
  );
}

interface RequestListProps {
  onChange: () => void;
  requests: FriendRequest[];
}

function ReceivedRequests({ onChange, requests }: RequestListProps) {
  if (requests.length === 0) {
    return null;
  }

  return (
    <Section count={requests.length} title="Demandes reçues">
      <ul className={LIST}>
        {requests.map((request) => (
          <li className={ROW} key={request.id}>
            <PlayerAvatar nickname={request.user.nickname} />
            <span className={NAME}>{request.user.nickname}</span>
            <FriendActionButton
              method="PATCH"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}/accept`}
            >
              Accepter
            </FriendActionButton>
            <FriendActionButton
              method="PATCH"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}/decline`}
              variant="secondary"
            >
              Refuser
            </FriendActionButton>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function SentRequests({ onChange, requests }: RequestListProps) {
  if (requests.length === 0) {
    return null;
  }

  return (
    <Section count={requests.length} title="Demandes envoyées">
      <ul className={LIST}>
        {requests.map((request) => (
          <li className={ROW} key={request.id}>
            <PlayerAvatar nickname={request.user.nickname} />
            <span className={NAME}>{request.user.nickname}</span>
            <span className="shrink-0 rounded-full bg-accent/50 px-2.5 py-0.5 text-xs font-medium text-ink">
              En attente
            </span>
            <FriendActionButton
              method="DELETE"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}`}
              variant="secondary"
            >
              Annuler
            </FriendActionButton>
          </li>
        ))}
      </ul>
    </Section>
  );
}

interface FriendSectionsProps {
  friends: FetchResult<Friend[]>;
  onChange: () => void;
  requests: FetchResult<FriendRequests>;
}

function FriendSections({ friends, onChange, requests }: FriendSectionsProps) {
  if (friends.status === "loading" || requests.status === "loading") {
    return <StatusMessage isLoading>Chargement des amis…</StatusMessage>;
  }

  if (friends.status === "error" || requests.status === "error") {
    return (
      <StatusMessage onRetry={onChange}>
        Impossible de charger vos amis.
      </StatusMessage>
    );
  }

  return (
    <>
      <ReceivedRequests onChange={onChange} requests={requests.data.received} />
      <Section count={friends.data.length} title="Mes amis">
        <FriendList friends={friends.data} onChange={onChange} />
      </Section>
      <SentRequests onChange={onChange} requests={requests.data.sent} />
    </>
  );
}

function FriendsPage() {
  const friends = useFetch<Friend[]>("/api/me/friends"),
    requests = useFetch<FriendRequests>("/api/me/friend_requests"),
    refresh = () => {
      friends.retry();
      requests.retry();
    },
    knownIds = [
      ...(friends.data ?? []).map((friendship) => friendship.friend.id),
      ...(requests.data?.received ?? []).map((request) => request.user.id),
      ...(requests.data?.sent ?? []).map((request) => request.user.id),
    ];

  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight text-ink">Amis</h1>
      <FriendSearch hiddenIds={knownIds} onAdded={refresh} />
      <FriendSections
        friends={friends}
        onChange={refresh}
        requests={requests}
      />
    </>
  );
}

export default FriendsPage;
