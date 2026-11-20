import FriendActionButton from "../components/FriendActionButton.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Friend } from "../types/Friend.ts";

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

function FriendsPage() {
  const friends = useFetch<Friend[]>("/api/me/friends");

  if (friends.status === "loading") {
    return <StatusMessage isLoading>Chargement des amis…</StatusMessage>;
  }

  if (friends.status === "error") {
    return (
      <StatusMessage onRetry={friends.retry}>
        Impossible de charger vos amis.
      </StatusMessage>
    );
  }

  return (
    <>
      <h1 className="text-2xl">Mes amis</h1>
      <FriendList friends={friends.data} onChange={friends.retry} />
    </>
  );
}

export default FriendsPage;
