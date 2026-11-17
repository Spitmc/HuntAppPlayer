import { InfoIcon, SendIcon, TrophyIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import StatBadge from "../components/StatBadge.tsx";
import StatusMessage from "../components/StatusMessage.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Collection } from "../types/Collection.ts";
import type { Team, TeamMessage } from "../types/Team.ts";
import type { Me } from "../types/User.ts";

interface TeamChatPageProps {
  teamId: number;
}

function TeamChatPage({ teamId }: TeamChatPageProps) {
  const path = `/api/clans/${String(teamId)}`,
    [error, setError] = useState(""),
    [sentMessages, setSentMessages] = useState<TeamMessage[]>([]),
    me = useFetch<Me>("/api/me"),
    messages = useFetch<Collection<TeamMessage>>(`${path}/messages`),
    team = useFetch<Team>(path),
    handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const form = event.currentTarget,
        messageContent = String(new FormData(form).get("message") ?? "").trim();

      if (messageContent === "") {
        return;
      }

      setError("");
      sendJson<TeamMessage>(`${path}/messages`, { messageContent })
        .then((message) => {
          setSentMessages((current) => [...current, message]);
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

  let content;

  if (messages.status === "loading" || me.status === "loading") {
    content = <StatusMessage isLoading>Chargement des messages…</StatusMessage>;
  } else if (messages.status === "error" || me.status === "error") {
    content = (
      <StatusMessage
        onRetry={() => {
          messages.retry();
          me.retry();
        }}
      >
        Impossible de charger les messages.
      </StatusMessage>
    );
  } else {
    const allMessages = [
      ...[...messages.data.member].reverse(),
      ...sentMessages,
    ];

    content = (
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
        {team.status === "success" && team.data.score !== undefined && (
          <StatBadge icon={TrophyIcon} label="Score" value={team.data.score} />
        )}
      </div>
      {content}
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
          className="rounded bg-black p-1 text-white"
          type="submit"
        >
          <SendIcon className="size-5" />
        </button>
      </form>
    </>
  );
}

export default TeamChatPage;
