import { InfoIcon, SendIcon, TrophyIcon } from "lucide-react";
import { type SubmitEvent, useEffect, useState } from "react";
import { Link } from "wouter";
import { errorMessage } from "../api/errorMessage.ts";
import { fetchJson } from "../api/fetchJson.ts";
import { sendJson } from "../api/sendJson.ts";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Team, TeamMessage } from "../types/Team.ts";
import type { Me } from "../types/User.ts";

interface MessageListProps {
  meId: number;
  messages: TeamMessage[];
  sentMessages: TeamMessage[];
}

interface MessageFormProps {
  onSent: (message: TeamMessage) => void;
  path: string;
}

interface TeamCardProps {
  team: Team;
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
    <ul className="flex flex-1 flex-col gap-2.5">
      {allMessages.length === 0 && (
        <li className="m-auto rounded-2xl border border-secondary/20 bg-white px-6 py-8 text-center text-sm text-ink/75 shadow-sm">
          Aucun message pour le moment. Lancez la discussion !
        </li>
      )}
      {allMessages.map((message) => {
        const isMine = message.senderId !== null && message.senderId === meId;

        return (
          <li
            className={
              isMine
                ? "max-w-[80%] self-end rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-sm break-words text-white shadow-sm"
                : "max-w-[80%] self-start rounded-2xl rounded-bl-md border border-secondary/20 bg-white px-3.5 py-2 text-sm break-words text-ink shadow-sm"
            }
            key={message.id}
          >
            <span className="mb-0.5 block text-[11px] font-semibold opacity-80">
              {isMine ? "Moi" : (message.senderNickname ?? "Joueur")}
            </span>
            {message.messageContent}
          </li>
        );
      })}
    </ul>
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
          setError(errorMessage(sendError, "Impossible d'envoyer le message."));
        })
        // The chat stays open: the button must work again for the next message
        .finally(() => {
          setIsSending(false);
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
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-transform active:scale-95 disabled:opacity-50"
          disabled={isSending}
          type="submit"
        >
          <SendIcon className="size-4" />
        </button>
      </form>
    </>
  );
}

function TeamCard({ team }: TeamCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-secondary/20 bg-white p-3.5 shadow-sm">
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-base font-bold text-primary-dark uppercase"
      >
        {team.clanName.charAt(0)}
      </span>
      <h2 className="min-w-0 flex-1 truncate text-base font-bold text-ink">
        {team.clanName}
      </h2>
      {typeof team.score === "number" && (
        <StatBadge icon={TrophyIcon} label="Score" value={team.score} />
      )}
      <Link
        aria-label="Détails de l'équipe"
        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
        href={`/team/${String(team.id)}`}
      >
        <InfoIcon className="size-5" />
      </Link>
    </div>
  );
}

function TeamChatPage({ teamId }: TeamChatPageProps) {
  const path = `/api/clans/${String(teamId)}`,
    [sentMessages, setSentMessages] = useState<TeamMessage[]>([]),
    me = useFetch<Me>("/api/me"),
    messages = useFetch<Collection<TeamMessage>>(`${path}/messages`),
    polled = usePolledMessages(path),
    team = useFetch<Team>(path);

  if (
    team.status === "loading" ||
    me.status === "loading" ||
    messages.status === "loading"
  ) {
    return <StatusMessage isLoading>Chargement…</StatusMessage>;
  }

  if (
    team.status === "error" ||
    me.status === "error" ||
    messages.status === "error"
  ) {
    return (
      <StatusMessage
        onRetry={() => {
          team.retry();
          me.retry();
          messages.retry();
        }}
      >
        Impossible de charger votre équipe.
      </StatusMessage>
    );
  }

  return (
    <>
      <TeamHeader />
      <TeamCard team={team.data} />
      <MessageList
        meId={me.data.id}
        messages={polled ?? messages.data.member}
        sentMessages={sentMessages}
      />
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
