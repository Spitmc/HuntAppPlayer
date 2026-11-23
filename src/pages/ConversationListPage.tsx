import { Link } from "wouter";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Conversation } from "../types/PrivateMessage.ts";

function ConversationItem({ conversation }: { conversation: Conversation }) {
  const { lastMessage, user } = conversation,
    isMine = lastMessage.senderId !== user.id;

  return (
    <li>
      <Link
        className="flex flex-col gap-1 p-3"
        href={`/messages/${String(user.id)}`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="truncate font-bold">{user.nickname}</span>
          <span className="shrink-0 text-xs">
            {new Date(lastMessage.sentAt).toLocaleDateString("fr-FR")}
          </span>
        </span>
        <span className="truncate text-sm">
          {isMine ? "Vous : " : ""}
          {lastMessage.content}
        </span>
      </Link>
    </li>
  );
}

function ConversationListPage() {
  const conversations = useFetch<Conversation[]>("/api/me/conversations");

  if (conversations.status === "loading") {
    return (
      <StatusMessage isLoading>Chargement des conversations…</StatusMessage>
    );
  }

  if (conversations.status === "error") {
    return (
      <StatusMessage onRetry={conversations.retry}>
        Impossible de charger vos conversations.
      </StatusMessage>
    );
  }

  return (
    <>
      <h1 className="text-2xl">Messages</h1>
      {conversations.data.length === 0 ? (
        <section className="flex flex-col items-center gap-4 py-10 text-center">
          <p>Aucune conversation pour le moment.</p>
          <Link className="rounded-lg bg-primary px-4 py-2" href="/friends">
            Écrire à un ami
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border-2">
          {conversations.data.map((conversation) => (
            <ConversationItem
              conversation={conversation}
              key={conversation.user.id}
            />
          ))}
        </ul>
      )}
    </>
  );
}

export default ConversationListPage;
