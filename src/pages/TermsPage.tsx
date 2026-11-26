import { ArrowLeftIcon } from "lucide-react";
import { useLocation } from "wouter";

const UPDATED_AT = "26 novembre 2026",
  SECTIONS: { paragraphs: string[]; title: string }[] = [
    {
      paragraphs: [
        "Chasse au trésor est une application de chasses au trésor : des concepteurs créent des parcours d'énigmes et des joueurs les résolvent, seuls ou en équipe. Elle est réalisée dans le cadre d'un projet universitaire (SAÉ 5.01).",
        "En créant un compte ou en utilisant l'application, vous acceptez les présentes conditions.",
      ],
      title: "1. Objet",
    },
    {
      paragraphs: [
        "L'inscription demande une adresse e-mail, un pseudonyme, un nom, un prénom et un mot de passe. Ces informations doivent être exactes.",
        "Votre mot de passe est personnel : ne le communiquez à personne. Il est demandé pour changer votre adresse e-mail.",
        "Vous pouvez modifier vos informations à tout moment depuis la page Paramètres.",
      ],
      title: "2. Compte",
    },
    {
      paragraphs: [
        "Les chasses se jouent dans des lieux réels. Respectez le code de la route, les propriétés privées, les lieux visités et les personnes qui s'y trouvent.",
        "La recherche des réponses doit rester loyale : il est interdit de tricher ou de perturber le jeu des autres joueurs.",
      ],
      title: "3. Déroulement des chasses",
    },
    {
      paragraphs: [
        "Les équipes, la messagerie d'équipe, les amis et les messages privés servent à jouer et à échanger entre joueurs.",
        "Les messages doivent rester respectueux : insultes, harcèlement, contenus illégaux ou diffusion d'informations personnelles d'autrui sont interdits. Un compte qui ne respecte pas ces règles peut être suspendu.",
      ],
      title: "4. Équipes et messagerie",
    },
    {
      paragraphs: [
        "Votre pseudonyme, votre score et celui de votre équipe apparaissent dans les classements, visibles par tous les joueurs.",
        "Votre adresse e-mail, votre nom et votre prénom ne sont jamais affichés aux autres joueurs.",
      ],
      title: "5. Classements et visibilité",
    },
    {
      paragraphs: [
        "Nous conservons les informations de votre compte, vos parties et vos scores, vos équipes, vos amis et vos messages, uniquement pour faire fonctionner l'application. Elles ne sont ni vendues ni transmises à des tiers.",
        "Pour certaines énigmes, votre position est demandée au moment où vous validez votre réponse. Elle sert seulement à vérifier que vous êtes au bon endroit et n'est pas enregistrée.",
        "Conformément au RGPD, vous pouvez demander l'accès, la rectification ou la suppression de vos données auprès de l'équipe du projet.",
      ],
      title: "6. Données personnelles",
    },
    {
      paragraphs: [
        "Vous êtes responsable de votre comportement pendant les chasses. L'application peut être interrompue, notamment pour maintenance, sans que cela ouvre droit à une compensation.",
        "Ces conditions peuvent évoluer ; la date de mise à jour figure en haut de cette page.",
      ],
      title: "7. Responsabilité et modifications",
    },
  ];

function TermsPage() {
  const [, setLocation] = useLocation(),
    goBack = () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        setLocation("/");
      }
    };

  return (
    <main className="flex flex-col gap-4 px-4 py-6 text-ink">
      <div className="flex items-center gap-3">
        <button
          aria-label="Retour"
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-secondary/20 bg-white text-ink shadow-sm transition-transform active:scale-95"
          onClick={goBack}
          type="button"
        >
          <ArrowLeftIcon className="size-5" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight">
          Conditions d'utilisation
        </h1>
      </div>
      <p className="text-xs text-ink/70">Dernière mise à jour : {UPDATED_AT}</p>
      {SECTIONS.map((section) => (
        <section
          className="flex flex-col gap-2 rounded-2xl border border-secondary/20 bg-white p-4 shadow-sm"
          key={section.title}
        >
          <h2 className="text-base font-bold">{section.title}</h2>
          {section.paragraphs.map((paragraph) => (
            <p className="text-sm leading-relaxed text-ink/80" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}

export default TermsPage;
