import { SettingsIcon } from "lucide-react";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import { formatDuration } from "../utils/formatDuration.ts";

/**
 * fake data until the page is connected to the API.
 */
const data = {
  history: [
    {
      difficulty: "Facile",
      durationMinutes: 84,
      endedAt: "2026-09-24",
      id: 1,
      riddleCount: 13,
      score: 324,
      title: "Les secrets de l'IUT",
    },
    {
      difficulty: "Moyenne",
      durationMinutes: 52,
      endedAt: "2026-09-18",
      id: 2,
      riddleCount: 6,
      score: 180,
      title: "Chasse de la U10",
    },
  ],
  user: { firstName: "Prénom", lastName: "Nom", nickname: "Pseudonyme" },
};

function ProfilePage() {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">Info profil</h1>
        <button
          className="flex items-center gap-1 rounded-lg bg-black px-3 py-1 text-sm text-white"
          type="button"
        >
          <SettingsIcon className="size-4" />
          Paramètres
        </button>
      </div>
      <section className="flex flex-col gap-3 rounded-2xl border p-4">
        <p className="text-2xl">{data.user.nickname}</p>
        <p className="text-lg">
          {data.user.lastName} {data.user.firstName}
        </p>
        <div className="flex gap-4">
          <button
            className="flex-1 rounded-lg bg-black py-1 text-white"
            type="button"
          >
            Amis
          </button>
          <button
            className="flex-1 rounded-lg bg-black py-1 text-white"
            type="button"
          >
            Messages
          </button>
        </div>
      </section>
      <h2 className="text-2xl">Historique des chasses</h2>
      <ul className="flex flex-col gap-3">
        {data.history.map((hunt) => (
          <li className="flex overflow-hidden rounded-2xl border" key={hunt.id}>
            <ImagePlaceholder className="w-28 shrink-0 border-r" />
            <div className="flex min-w-0 flex-col p-3 text-sm">
              <h3 className="truncate text-base font-bold">{hunt.title}</h3>
              <p>
                Terminé le :{" "}
                {new Date(hunt.endedAt).toLocaleDateString("fr-FR")}
              </p>
              <p>Temps : {formatDuration(hunt.durationMinutes)}</p>
              <p>Score : {hunt.score} points</p>
              <p>Difficulté : {hunt.difficulty}</p>
              <p>Nb. d'énigmes : {hunt.riddleCount}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default ProfilePage;
