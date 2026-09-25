import { Link } from "wouter";

function WelcomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-4">
      <h1>Bienvenue sur Chasse au trésor</h1>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link href="/login">Se connecter</Link>
        <Link href="/register">S'inscrire</Link>
      </div>
    </main>
  );
}

export default WelcomePage;
