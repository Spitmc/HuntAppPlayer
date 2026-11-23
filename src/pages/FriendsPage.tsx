import { Link } from "wouter";
import FriendActionButton from "../components/FriendActionButton.tsx";
import FriendSearch from "../components/FriendSearch.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { type FetchResult, useFetch } from "../hooks/useFetch.ts";
import type { Friend, FriendRequest, FriendRequests } from "../types/Friend.ts";

interface FriendListProps {
  friends: Friend[];
  onChange: () => void;
}

function FriendList({ friends, onChange }: FriendListProps) {
  if (friends.length === 0) {
    return <p>Vous n'avez pas encore d'amis.</p>;
  }

  return (
    <ul className="flex flex-col divide-y rounded-lg border-2">
      {friends.map((friendship) => (
        <li
          className="flex items-center justify-between gap-2 p-3"
          key={friendship.id}
        >
          <span className="flex-1 truncate font-bold">
            {friendship.friend.nickname}
          </span>
          <Link
            className="rounded-lg border border-primary px-3 py-1 text-sm"
            href={`/messages/${String(friendship.friend.id)}`}
          >
            Écrire
          </Link>
          <FriendActionButton
            method="DELETE"
            onDone={onChange}
            path={`/api/be_friends/${String(friendship.id)}`}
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
    <>
      <h2 className="text-xl">Demandes reçues ({requests.length})</h2>
      <ul className="flex flex-col divide-y rounded-lg border-2">
        {requests.map((request) => (
          <li className="flex items-center gap-2 p-3" key={request.id}>
            <span className="flex-1 truncate font-bold">
              {request.user.nickname}
            </span>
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
            >
              Refuser
            </FriendActionButton>
          </li>
        ))}
      </ul>
    </>
  );
}

function SentRequests({ onChange, requests }: RequestListProps) {
  if (requests.length === 0) {
    return null;
  }

  return (
    <>
      <h2 className="text-xl">Demandes envoyées ({requests.length})</h2>
      <ul className="flex flex-col divide-y rounded-lg border-2">
        {requests.map((request) => (
          <li
            className="flex items-center justify-between gap-2 p-3"
            key={request.id}
          >
            <span className="truncate font-bold">{request.user.nickname}</span>
            <FriendActionButton
              method="DELETE"
              onDone={onChange}
              path={`/api/be_friends/${String(request.id)}`}
            >
              Annuler
            </FriendActionButton>
          </li>
        ))}
      </ul>
    </>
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
      <h2 className="text-xl">Mes amis ({friends.data.length})</h2>
      <FriendList friends={friends.data} onChange={onChange} />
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
      <h1 className="text-2xl">Amis</h1>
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
