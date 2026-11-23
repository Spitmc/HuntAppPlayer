import { ArrowLeftIcon, SendIcon } from "lucide-react";
import { type SubmitEvent, useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import { fetchJson } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Player } from "../types/Friend.ts";
import type { PrivateMessage } from "../types/PrivateMessage.ts";

const POLL_INTERVAL_MS = 3000;

interface MessageListProps {
  friendId: number;
  sentMessages: PrivateMessage[];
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

function MessageList({ friendId, sentMessages }: MessageListProps) {
  const path = `/api/users/${String(friendId)}/private_messages`,
    messages = useFetch<Collection<PrivateMessage>>(path),
    loaded = usePolledMessages(path) ?? messages.data?.member ?? [],
    knownIds = new Set(loaded.map((message) => message.id)),
    allMessages = [
      ...[...loaded].reverse(),
      ...sentMessages.filter((message) => !knownIds.has(message.id)),
    ];

  if (messages.status === "loading") {
    return <StatusMessage isLoading>Chargement des messages…</StatusMessage>;
  }

  if (messages.status === "error") {
    return (
      <StatusMessage onRetry={messages.retry}>
        Impossible de charger les messages.
      </StatusMessage>
    );
  }

  if (allMessages.length === 0) {
    return <StatusMessage>Aucun message. Écrivez le premier !</StatusMessage>;
  }

  return (
    <ul className="flex flex-1 flex-col gap-3">
      {allMessages.map((message) => (
        <li
          className={
            message.senderId === friendId
              ? "max-w-[75%] self-start rounded-2xl border px-3 py-1"
              : "max-w-[75%] self-end rounded-2xl bg-black px-3 py-1 text-white"
          }
          key={message.id}
        >
          {message.privateMessageContent}
        </li>
      ))}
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
      {error !== "" && <p className="text-sm text-red-700">{error}</p>}
      <form
        className="flex items-center gap-2 rounded-lg border-2 px-2 py-1"
        onSubmit={handleSubmit}
      >
        <input
          autoComplete="off"
          className="min-w-0 flex-1 outline-none"
          maxLength={2000}
          name="message"
          placeholder="Envoyer un message…"
          type="text"
        />
        <button className="rounded bg-black p-1 text-white" type="submit">
          <SendIcon className="size-5" />
        </button>
      </form>
    </>
  );
}

function ConversationPage() {
  const { id } = useParams<"/messages/:id">(),
    friendId = Number(id),
    friend = useFetch<Player>(`/api/users/${id}`),
    [sentMessages, setSentMessages] = useState<PrivateMessage[]>([]);

  return (
    <>
      <div className="flex items-center gap-2 border-b pb-3">
        <Link href="/messages">
          <ArrowLeftIcon className="size-6" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold">
          {friend.status === "success" ? friend.data.userNickname : "Messages"}
        </h1>
      </div>
      <MessageList friendId={friendId} sentMessages={sentMessages} />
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
