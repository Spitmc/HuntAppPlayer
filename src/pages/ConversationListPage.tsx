import { ChevronRightIcon } from "lucide-react";
import { Link } from "wouter";
import PlayerAvatar from "../components/PlayerAvatar.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Conversation } from "../types/PrivateMessage.ts";

function formatSentAt(sentAt: string): string {
  const date = new Date(sentAt);

  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("fr-FR");
}

function ConversationItem({ conversation }: { conversation: Conversation }) {
  const { lastMessage, user } = conversation,
    isMine = lastMessage.senderId !== user.id;

  return (
    <li>
      <Link
        className="flex items-center gap-3 px-3.5 py-3 transition-colors active:bg-accent/30"
        href={`/messages/${String(user.id)}`}
      >
        <PlayerAvatar nickname={user.nickname} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold text-ink">
              {user.nickname}
            </span>
            <span className="shrink-0 text-[11px] font-medium text-ink/60">
              {formatSentAt(lastMessage.sentAt)}
            </span>
          </span>
          <span className="truncate text-xs text-ink/75">
            {isMine && <span className="font-semibold">Vous : </span>}
            {lastMessage.content}
          </span>
        </span>
        <ChevronRightIcon
          aria-hidden
          className="size-5 shrink-0 text-secondary/45"
        />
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
      <h1 className="text-2xl font-bold tracking-tight text-ink">Messages</h1>
      {conversations.data.length === 0 ? (
        <section className="flex flex-col items-center gap-4 rounded-2xl border border-secondary/20 bg-white px-6 py-10 text-center shadow-sm">
          <p className="text-sm text-ink/75">
            Aucune conversation pour le moment.
          </p>
          <Link
            className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
            href="/friends"
          >
            Écrire à un ami
          </Link>
        </section>
      ) : (
        <ul className="flex flex-col divide-y divide-secondary/15 overflow-hidden rounded-2xl border border-secondary/20 bg-white shadow-sm">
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
