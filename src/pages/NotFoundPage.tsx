import { Link } from "wouter";

function NotFoundPage() {
  return (
    <section className="flex flex-col gap-4">
      <h1>Page introuvable</h1>
      <p>La page demandée n'existe pas.</p>
      <Link href="/home">Retour à l'accueil</Link>
    </section>
  );
}

export default NotFoundPage;
