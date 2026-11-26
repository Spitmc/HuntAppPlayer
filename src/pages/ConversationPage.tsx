import { ArrowLeftIcon, SendIcon } from "lucide-react";
import { type SubmitEvent, useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { fetchJson } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import PlayerAvatar from "../components/PlayerAvatar.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Player } from "../types/Friend.ts";
import type { PrivateMessage } from "../types/PrivateMessage.ts";

const POLL_INTERVAL_MS = 3000;

interface MessageListProps {
  friendId: number;
  messages: PrivateMessage[];
}

interface MessageFormProps {
  friendId: number;
  onSent: (message: PrivateMessage) => void;
}

function usePolledMessages(path: string) {
  const [polled, setPolled] = useState<null | PrivateMessage[]>(null);

  useEffect(() => {
    let timeout = 0;
    const controller = new AbortController(),
      poll = () => {
        timeout = window.setTimeout(() => {
          fetchJson<Collection<PrivateMessage>>(path, controller.signal)
            .then((data) => {
              setPolled(data.member);
            })
            .catch(() => null)
            .finally(() => {
              if (!controller.signal.aborted) {
                poll();
              }
            });
        }, POLL_INTERVAL_MS);
      };

    poll();

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [path]);

  return polled;
}

function formatTime(sentAt: string): string {
  return new Date(sentAt).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mergeMessages(
  loaded: PrivateMessage[],
  sent: PrivateMessage[],
): PrivateMessage[] {
  const knownIds = new Set(loaded.map((message) => message.id));

  return [
    ...[...loaded].reverse(),
    ...sent.filter((message) => !knownIds.has(message.id)),
  ];
}

function MessageList({ friendId, messages }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <p className="m-auto rounded-2xl border border-secondary/20 bg-white px-6 py-8 text-center text-sm text-ink/75 shadow-sm">
        Aucun message. Écrivez le premier !
      </p>
    );
  }

  return (
    <ul className="flex flex-1 flex-col gap-2.5">
      {messages.map((message) => {
        const isMine = message.senderId !== friendId;

        return (
          <li
            className={
              isMine
                ? "max-w-[80%] self-end rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm break-words text-white shadow-sm"
                : "max-w-[80%] self-start rounded-2xl rounded-bl-md border border-secondary/20 bg-white px-3.5 py-2 text-sm break-words text-ink shadow-sm"
            }
            key={message.id}
          >
            {message.privateMessageContent}
            <time
              className="mt-0.5 block text-right text-[10px] opacity-70"
              dateTime={message.privateMessageSentAt}
            >
              {formatTime(message.privateMessageSentAt)}
            </time>
          </li>
        );
      })}
    </ul>
  );
}

function MessageForm({ friendId, onSent }: MessageFormProps) {
  const [error, setError] = useState(""),
    handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      const form = event.currentTarget,
        entry = new FormData(form).get("message"),
        content = typeof entry === "string" ? entry.trim() : "";

      if (content === "") {
        return;
      }

      setError("");
      sendJson<PrivateMessage>(
        `/api/users/${String(friendId)}/private_messages`,
        { content },
      )
        .then((message) => {
          onSent(message);
          form.reset();
        })
        .catch((sendError: unknown) => {
          setError(
            sendError instanceof Error
              ? sendError.message
              : "Impossible d'envoyer le message.",
          );
        });
    };

  return (
    <>
      {error !== "" && (
        <p className="rounded-xl bg-red-100 px-3.5 py-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <form
        className="flex items-center gap-2 rounded-2xl border border-secondary/30 bg-white py-1.5 pr-1.5 pl-3.5 shadow-md focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30"
        onSubmit={handleSubmit}
      >
        <input
          aria-label="Message"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/50"
          maxLength={2000}
          name="message"
          placeholder="Envoyer un message…"
          type="text"
        />
        <button
          aria-label="Envoyer"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-transform active:scale-95"
          type="submit"
        >
          <SendIcon className="size-4" />
        </button>
      </form>
    </>
  );
}

function ConversationPage() {
  const { id } = useParams<"/messages/:id">(),
    friendId = Number(id),
    path = `/api/users/${id}/private_messages`,
    friend = useFetch<Player>(`/api/users/${id}`),
    messages = useFetch<Collection<PrivateMessage>>(path),
    polled = usePolledMessages(path),
    [sentMessages, setSentMessages] = useState<PrivateMessage[]>([]);

  if (friend.status === "loading" || messages.status === "loading") {
    return <StatusMessage isLoading>Chargement…</StatusMessage>;
  }

  if (friend.status === "error" || messages.status === "error") {
    return (
      <StatusMessage
        onRetry={() => {
          friend.retry();
          messages.retry();
        }}
      >
        Impossible de charger la conversation.
      </StatusMessage>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-2xl border border-secondary/20 bg-white p-3 shadow-sm">
        <Link
          aria-label="Retour aux messages"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
          href="/messages"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>
        <PlayerAvatar nickname={friend.data.userNickname} />
        <h1 className="min-w-0 flex-1 truncate text-base font-bold text-ink">
          {friend.data.userNickname}
        </h1>
      </div>
      <MessageList
        friendId={friendId}
        messages={mergeMessages(polled ?? messages.data.member, sentMessages)}
      />
      <MessageForm
        friendId={friendId}
        onSent={(message) => {
          setSentMessages((current) => [...current, message]);
        }}
      />
    </>
  );
}

export default ConversationPage;
