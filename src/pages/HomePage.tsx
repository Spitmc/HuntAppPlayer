import { Link } from "wouter";
import ImagePlaceholder from "../components/ImagePlaceholder.tsx";

const backOfficeUrl = import.meta.env.VITE_BACKEND_URL;

function HomePage() {
  return (
    <>
      <h1 className="text-center text-2xl">Bonjour aventurier(ière)</h1>
      <ImagePlaceholder className="h-40 w-full rounded-2xl" />
      <p className="text-center">
        Résolvez les énigmes cachées et devenez le meilleur chasseur !
      </p>
      <Link
        className="rounded-lg bg-primary px-4 py-3 text-center text-lg"
        href="/hunts"
      >
        Découvrir les chasses
      </Link>
      <section className="flex flex-col rounded-2xl border">
        <h2 className="border-b py-2 text-center text-lg">
          Créez votre propre chasse
        </h2>
        <div className="flex flex-col items-center gap-3 p-4">
          <ImagePlaceholder className="h-24 w-full rounded-lg" />
          <p className="text-center text-sm">
            Imaginez vos énigmes, placez-les et partagez-les
          </p>
          <a
            className="rounded-lg bg-primary-dark px-4 py-2 text-white"
            href={backOfficeUrl}
          >
            Accéder au site de création
          </a>
        </div>
      </section>
    </>
  );
}

export default HomePage;
