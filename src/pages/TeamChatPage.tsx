import { InfoIcon, SendIcon, TrophyIcon } from "lucide-react";
import { type SubmitEvent, useEffect, useState } from "react";
import { Link } from "wouter";
import { fetchJson } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Team, TeamMessage } from "../types/Team.ts";
import type { Me } from "../types/User.ts";

interface ChatMessagesProps {
  path: string;
  sentMessages: TeamMessage[];
}

interface MessageListProps {
  meId: number;
  messages: TeamMessage[];
  sentMessages: TeamMessage[];
}

interface MessageFormProps {
  onSent: (message: TeamMessage) => void;
  path: string;
}

interface TeamChatPageProps {
  teamId: number;
}

const POLL_INTERVAL_MS = 3000;

function usePolledMessages(path: string) {
  const [polled, setPolled] = useState<null | TeamMessage[]>(null);

  useEffect(() => {
    const controller = new AbortController(),
      id = setInterval(() => {
        fetchJson<Collection<TeamMessage>>(
          `${path}/messages`,
          controller.signal,
        )
          .then((data) => {
            setPolled(data.member);
          })
          .catch(() => null);
      }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(id);
      controller.abort();
    };
  }, [path]);

  return polled;
}

function MessageList({ meId, messages, sentMessages }: MessageListProps) {
  const knownIds = new Set(messages.map((message) => message.id)),
    allMessages = [
      ...[...messages].reverse(),
      ...sentMessages.filter((message) => !knownIds.has(message.id)),
    ];

  return (
    <ul className="flex flex-1 flex-col gap-3">
      {allMessages.map((message) => {
        const isMine = message.senderId !== null && message.senderId === meId;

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

function ChatMessages({ path, sentMessages }: ChatMessagesProps) {
  const me = useFetch<Me>("/api/me"),
    messages = useFetch<Collection<TeamMessage>>(`${path}/messages`),
    polled = usePolledMessages(path);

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

  return (
    <MessageList
      meId={me.data.id}
      messages={polled ?? messages.data.member}
      sentMessages={sentMessages}
    />
  );
}

function MessageForm({ onSent, path }: MessageFormProps) {
  const [error, setError] = useState(""),
    [isSending, setIsSending] = useState(false),
    handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      const form = event.currentTarget,
        entry = new FormData(form).get("message"),
        messageContent = typeof entry === "string" ? entry.trim() : "";

      if (messageContent === "") {
        return;
      }

      setError("");
      setIsSending(true);
      sendJson<TeamMessage>(`${path}/messages`, { messageContent })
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
        })
        // The chat stays open: the button must work again for the next message
        .finally(() => {
          setIsSending(false);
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
          aria-label="Message"
          autoComplete="off"
          className="min-w-0 flex-1 outline-none"
          maxLength={2000}
          name="message"
          placeholder="Envoyer un message…"
          type="text"
        />
        <button
          aria-label="Envoyer"
          className="rounded bg-black p-1 text-white disabled:opacity-50"
          disabled={isSending}
          type="submit"
        >
          <SendIcon className="size-5" />
        </button>
      </form>
    </>
  );
}

function TeamChatPage({ teamId }: TeamChatPageProps) {
  const path = `/api/clans/${String(teamId)}`,
    [sentMessages, setSentMessages] = useState<TeamMessage[]>([]),
    team = useFetch<Team>(path);

  return (
    <>
      <TeamHeader />
      <div className="flex items-center gap-2 border-b pb-3">
        <h2 className="min-w-0 flex-1 truncate font-bold">
          {team.status === "success" ? team.data.clanName : "Mon équipe"}
        </h2>
        <Link aria-label="Détails de l'équipe" href={`/team/${String(teamId)}`}>
          <InfoIcon className="size-6" />
        </Link>
        {team.status === "success" && typeof team.data.score === "number" && (
          <StatBadge icon={TrophyIcon} label="Score" value={team.data.score} />
        )}
      </div>
      <ChatMessages path={path} sentMessages={sentMessages} />
      <MessageForm
        onSent={(message) => {
          setSentMessages((current) => [...current, message]);
        }}
        path={path}
      />
    </>
  );
}

export default TeamChatPage;
