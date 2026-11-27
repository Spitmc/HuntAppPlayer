# Chasses au trésor : front

Application React des participants aux chasses au trésor de l'IUT de Reims (SAÉ 5.Real.01). Elle utilise l'API Symfony du dépôt [sae5-01-back](https://iut-info.univ-reims.fr/gitlab/re0055/sae5-01-back).

## Groupe

| Nom | Login |
| --- | --- |
| Valentin Gerbaux | gerb0023 |
| Antoine Guyot | guyo0082 |
| Sacha Marko | mark0010 |
| Noa Re | re0055 |
| Ilan Rigolio | rigo0023 |
| Lucas Vigne | vign0057 |

## Technologies

React 19, TypeScript, Vite 8, Tailwind CSS 4, Wouter pour la navigation et Leaflet pour les cartes.

## Prérequis

- Node.js 22.13 ou plus récent dans la version 22, ou Node.js 24 et plus
- Le back lancé, avec ses fixtures : suivre d'abord le README de `sae5-01-back`

## Installation

```bash
git clone https://iut-info.univ-reims.fr/gitlab/re0055/sae5-01-front.git
cd sae5-01-front
npm ci
```

## Configuration

Par défaut, l'application cherche le back sur `https://127.0.0.1:8000`. Si `composer start` affiche une adresse en HTTP, créez un fichier `.env.development.local` (ignoré par Git) :

```bash
echo 'VITE_BACKEND_URL=http://127.0.0.1:8000' > .env.development.local
```

`VITE_BACKEND_URL` est la seule variable utilisée. Sa valeur est envoyée au navigateur, il ne faut donc pas y mettre de secret.

| Commande | Fichier lu | Valeur par défaut |
| --- | --- | --- |
| `npm run dev` | `.env.development` | `https://127.0.0.1:8000` |
| `npm run build` | `.env.production` | Vide, la compilation s'arrête tant qu'elle n'est pas renseignée |

Pour compiler : `VITE_BACKEND_URL=<adresse du back> npm run build`, ou renseigner `.env.production.local`.

## Lancement

```bash
npm run dev
```

Ouvrez l'adresse affichée par Vite, sur le port 5173. En développement, Vite transmet les appels vers `/api` au back.

Pour se connecter : `player@example.com`, mot de passe `password`. Le formulaire accepte aussi le pseudo. Les autres comptes sont dans le README du back.

## Production

La version compilée est servie sous `/app/`, car le site des concepteurs occupe la racine du domaine. Ce préfixe ne concerne que `npm run build` et `npm run preview` : `npm run dev` reste à la racine.

Le `Dockerfile` compile l'application, puis la sert avec nginx. Une adresse inconnue sous `/app/` renvoie `index.html`, pour qu'une page puisse être rechargée.

```bash
docker build --build-arg VITE_BACKEND_URL=https://votre-domaine.fr -t sae-front .
```

En production, `VITE_BACKEND_URL` est l'adresse du site des concepteurs, utilisée par le lien de la page d'accueil. Les appels à l'API restent sur le même domaine (`/api`).

Le déploiement complet (front, back, base de données et Apache) est décrit dans le README du back.

## Scripts

| Commande | Utilisation |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification des types et compilation |
| `npm run preview` | Aperçu de la version compilée, sous `/app/` |
| `npm run lint` | ESLint et Stylelint |
| `npm run fix` | Correction automatique |

## Pages

| Route | Page |
| --- | --- |
| `/` | Accueil public |
| `/login`, `/register` | Connexion et inscription |
| `/home` | Accueil connecté |
| `/hunts`, `/hunts/:id` | Liste et détail des chasses, avec le classement des équipes |
| `/runs` | Mes chasses |
| `/runs/:id` | Énigme en cours, avec sa carte |
| `/team` | Messagerie de son équipe, ou liste des équipes si l'on n'en a pas (clans dans l'API) |
| `/team/new`, `/team/:id`, `/team/:id/edit` | Création, détail et modification d'une équipe |
| `/profile` | Profil, classement et statistiques |
| `/friends` | Amis, demandes reçues et envoyées, ajout par pseudo |
| `/messages`, `/messages/:id` | Conversations privées avec ses amis |

## Tester les fonctionnalités

1. Se connecter avec `player@example.com`.
2. Dans `/hunts`, ouvrir une chasse et cliquer sur « Jouer en solo ».
3. Si l'énigme a un lieu, cliquer sur « Je suis arrivé », puis répondre. Pour une énigme de texte, la réponse est dans la colonne `expected_answer` de la table `riddle` (Adminer, voir le README du back).
4. Donner une mauvaise réponse : l'énigme suivante reste inaccessible.
5. Consulter le classement et les statistiques dans `/profile`.
6. Ouvrir une autre chasse et cliquer sur « Jouer en équipe ». Le classement des équipes de cette chasse s'affiche au-dessus des boutons.
7. Ouvrir `/team` : la messagerie de l'équipe s'affiche. L'icône « Détails de l'équipe » ouvre sa fiche. Ce compte en est le chef : il peut la modifier (icône crayon) ou la léguer à un membre (« Léguer l'équipe à… »).
8. Dans `/friends`, ajouter un ami par son pseudo, puis cliquer sur « Écrire » à côté d'un ami pour ouvrir la conversation dans `/messages`.

## En cas de problème

Si la connexion échoue avec une erreur 502, le back n'est pas lancé ou `VITE_BACKEND_URL` n'a pas le bon protocole (`http` ou `https`). Redémarrez `npm run dev` après une modification de cette variable.
