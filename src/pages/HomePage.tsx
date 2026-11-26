import {
  CompassIcon,
  ExternalLinkIcon,
  MapIcon,
  PenToolIcon,
  PuzzleIcon,
  TrophyIcon,
} from "lucide-react";
import { Link } from "wouter";
import logo from "../assets/logo.webp";
import StatusMessage from "../components/StatusMessage.tsx";
import { useFetch } from "../hooks/useFetch.ts";
import type { Me } from "../types/User.ts";

const backOfficeUrl = import.meta.env.VITE_BACKEND_URL,
  CARD = "rounded-2xl border border-secondary/20 bg-white shadow-sm",
  ICON_TILE =
    "flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-dark",
  STEPS = [
    {
      icon: MapIcon,
      text: "Trouvez une chasse près de chez vous.",
      title: "Choisissez",
    },
    {
      icon: PuzzleIcon,
      text: "Rendez-vous sur place et résolvez les énigmes.",
      title: "Explorez",
    },
    {
      icon: TrophyIcon,
      text: "Jouez en solo ou en équipe et grimpez au classement.",
      title: "Gagnez",
    },
  ];

function HomePage() {
  const me = useFetch<Me>("/api/me");

  if (me.status === "loading") {
    return <StatusMessage isLoading>Chargement…</StatusMessage>;
  }

  return (
    <>
      <section
        className={`flex flex-col items-center gap-4 px-5 pt-6 pb-5 text-center ${CARD}`}
      >
        <span className="flex size-20 items-center justify-center rounded-full border border-secondary/20 bg-accent/30 p-3 shadow-sm">
          <img alt="" className="h-full w-full object-contain" src={logo} />
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-ink">
            {me.status === "success"
              ? `Bonjour ${me.data.nickname} !`
              : "Bonjour !"}
          </h1>
          <p className="text-sm leading-relaxed text-ink/75">
            Résolvez les énigmes cachées et devenez le meilleur chasseur !
          </p>
        </div>
        <Link
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-base font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
          href="/hunts"
        >
          <CompassIcon aria-hidden className="size-5" />
          Découvrir les chasses
        </Link>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-ink">Comment ça marche ?</h2>
        <ol className="flex flex-col gap-2.5">
          {STEPS.map((step) => (
            <li
              className={`flex items-center gap-3.5 p-3.5 ${CARD}`}
              key={step.title}
            >
              <span className={ICON_TILE}>
                <step.icon aria-hidden className="size-5" />
              </span>
              <div className="flex min-w-0 flex-col">
                <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
                <p className="text-xs leading-relaxed text-ink/75">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`flex flex-col gap-3.5 p-4 ${CARD}`}>
        <div className="flex items-center gap-3.5">
          <span className={ICON_TILE}>
            <PenToolIcon aria-hidden className="size-5" />
          </span>
          <div className="flex min-w-0 flex-col">
            <h2 className="text-base font-bold text-ink">
              Créez votre propre chasse
            </h2>
            <p className="text-xs leading-relaxed text-ink/75">
              Imaginez vos énigmes, placez-les et partagez-les.
            </p>
          </div>
        </div>
        <a
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-white px-4 py-3 text-sm font-semibold text-primary-dark shadow-sm transition-transform active:scale-[0.98]"
          href={backOfficeUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Accéder au site de création
          <ExternalLinkIcon aria-hidden className="size-4" />
          <span className="sr-only">(nouvel onglet)</span>
        </a>
      </section>
    </>
  );
}

export default HomePage;
