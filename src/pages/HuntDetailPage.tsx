import { MapIcon, StarIcon, TimerIcon, XIcon } from "lucide-react";
import { Link } from "wouter";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";
import { formatDuration } from "../utils/formatDuration.ts";

/**
 * Sample data used until the page is connected to the API.
 */
const hunt = {
  description:
    "Partez à la découverte des recoins cachés de l'IUT et de son histoire. Chaque énigme vous mène un peu plus loin dans les bâtiments.",
  difficulty: "Facile",
  estimatedMinutes: 84,
  riddleCount: 13,
  title: "Les secrets de l'IUT",
};

function HuntDetailPage() {
  return (
    <>
      <div className="relative">
        <ImagePlaceholder className="h-48 w-full rounded-2xl" />
        <Link
          aria-label="Fermer"
          className="absolute top-2 right-2 rounded-full border bg-white p-1"
          href="/hunts"
        >
          <XIcon className="size-6" />
        </Link>
      </div>
      <h1 className="border-b pb-2 text-2xl font-bold">{hunt.title}</h1>
      <ul className="flex flex-col gap-2">
        <li className="flex items-center gap-3">
          <TimerIcon className="size-6 shrink-0" />
          Temps estimé : {formatDuration(hunt.estimatedMinutes)}
        </li>
        <li className="flex items-center gap-3">
          <StarIcon className="size-6 shrink-0" />
          Difficulté : {hunt.difficulty}
        </li>
        <li className="flex items-center gap-3">
          <MapIcon className="size-6 shrink-0" />
          Nombre d'énigmes : {hunt.riddleCount}
        </li>
      </ul>
      <p>{hunt.description}</p>
      <button
        className="mt-auto rounded-lg bg-primary px-4 py-3 text-lg"
        type="button"
      >
        S'inscrire
      </button>
    </>
  );
}

export default HuntDetailPage;
