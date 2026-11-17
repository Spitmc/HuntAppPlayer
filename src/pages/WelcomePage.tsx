import { Link } from "wouter";
import logo from "../assets/logo.webp";

function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 p-4">
      <img alt="Logo Chasse au trésor" className="w-32" src={logo} />
      <h1 className="text-center text-2xl font-bold">
        Bienvenue sur Chasse au trésor
      </h1>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link
          className="rounded bg-primary px-4 py-2 text-center"
          href="/login"
        >
          Se connecter
        </Link>
        <Link
          className="rounded border border-primary px-4 py-2 text-center"
          href="/register"
        >
          S'inscrire
        </Link>
      </div>
    </main>
  );
}

export default WelcomePage;
