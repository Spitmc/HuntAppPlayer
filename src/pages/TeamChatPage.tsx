import { InfoIcon, SendIcon, TrophyIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { sendJson } from "../api/sendJson.ts";
import StatBadge from "../components/StatBadge.tsx";
import TeamHeader from "../components/TeamHeader.tsx";
import TeamMessageList from "../components/TeamMessageList.tsx";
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
    handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();

      const form = event.currentTarget,
        value = new FormData(form).get("message"),
        messageContent = typeof value === "string" ? value.trim() : "";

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
      <TeamMessageList
        me={me}
        messages={messages}
        sentMessages={sentMessages}
      />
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
