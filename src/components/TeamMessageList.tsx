import type { FetchResult } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { TeamMessage } from "../types/Team.ts";
import type { Me } from "../types/User.ts";
import StatusMessage from "./StatusMessage.tsx";

type Retryable<T> = FetchResult<T> & { retry: () => void };

interface TeamMessageListProps {
  me: Retryable<Me>;
  messages: Retryable<Collection<TeamMessage>>;
  sentMessages: TeamMessage[];
}

function TeamMessageList({ me, messages, sentMessages }: TeamMessageListProps) {
  if (messages.status === "loading" || me.status === "loading") {
    return <StatusMessage isLoading>Chargement des messages…</StatusMessage>;
  }

  if (messages.status === "error" || me.status === "error") {
    return (
      <StatusMessage
        onRetry={() => {
          messages.retry();
          me.retry();
        }}
      >
        Impossible de charger les messages.
      </StatusMessage>
    );
  }

  const allMessages = [...[...messages.data.member].reverse(), ...sentMessages];

  return (
    <ul className="flex flex-1 flex-col gap-3">
      {allMessages.map((message) => {
        const isMine =
          message.senderId !== null && message.senderId === me.data.id;

        return (
          <li
            className={
              isMine
                ? "max-w-[75%] self-end rounded-2xl bg-black px-3 py-1 text-white"
                : "max-w-[75%] self-start rounded-2xl border px-3 py-1"
            }
            key={message.id}
          >
            <span className="block text-xs font-bold">
              {isMine ? "Moi" : (message.senderNickname ?? "Joueur")}
            </span>
            {message.messageContent}
          </li>
        );
      })}
    </ul>
  );
}

export default TeamMessageList;
