import { Link } from "wouter";
import logo from "../assets/logo.webp";

function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10 text-ink">
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="flex size-32 items-center justify-center rounded-full border border-secondary/20 bg-white p-5 shadow-md">
          <img
            alt="Logo Chasse au trésor"
            className="h-full w-full object-contain"
            src={logo}
          />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl leading-tight font-bold tracking-tight">
            Bienvenue sur Chasse au trésor
          </h1>
          <p className="text-sm leading-relaxed text-ink/75">
            Partez à l'aventure, résolvez les énigmes et devenez le meilleur
            chasseur !
          </p>
        </div>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2.5">
        <Link
          className="rounded-xl bg-primary px-4 py-3.5 text-center text-base font-semibold text-white shadow-sm transition-transform active:scale-[0.98]"
          href="/login"
        >
          Se connecter
        </Link>
        <Link
          className="rounded-xl border-2 border-primary bg-white px-4 py-3 text-center text-base font-semibold text-primary-dark shadow-sm transition-transform active:scale-[0.98]"
          href="/register"
        >
          S'inscrire
        </Link>
      </div>
      <Link className="text-xs text-ink/70 underline" href="/conditions">
        Conditions d'utilisation
      </Link>
    </main>
  );
}

export default WelcomePage;
