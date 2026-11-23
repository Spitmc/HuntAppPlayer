import FriendActionButton from "../components/FriendActionButton.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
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
          <span className="truncate font-bold">
            {friendship.friend.nickname}
          </span>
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

function FriendsPage() {
  const friends = useFetch<Friend[]>("/api/me/friends"),
    requests = useFetch<FriendRequests>("/api/me/friend_requests"),
    refresh = () => {
      friends.retry();
      requests.retry();
    };

  if (friends.status === "loading" || requests.status === "loading") {
    return <StatusMessage isLoading>Chargement des amis…</StatusMessage>;
  }

  if (friends.status === "error" || requests.status === "error") {
    return (
      <StatusMessage onRetry={refresh}>
        Impossible de charger vos amis.
      </StatusMessage>
    );
  }

  return (
    <>
      <h1 className="text-2xl">Amis</h1>
      <ReceivedRequests onChange={refresh} requests={requests.data.received} />
      <h2 className="text-xl">Mes amis ({friends.data.length})</h2>
      <FriendList friends={friends.data} onChange={refresh} />
      <SentRequests onChange={refresh} requests={requests.data.sent} />
    </>
  );
}

export default FriendsPage;
