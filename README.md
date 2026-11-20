# Chasse au trésor — application participants

Application React des participants aux chasses au trésor de l'IUT (SAÉ 5.Real.01).
Elle consomme l'API Symfony du dépôt `sae5-01-back`.

## Prérequis

- L'API (`sae5-01-back`) lancée sur `https://127.0.0.1:8000`

## Installation

```bash
npm install
```

## Lancement

```bash
npm run dev
```

L'application est disponible sur https://localhost:5173.

Le certificat HTTPS est auto-signé (`@vitejs/plugin-basic-ssl`) : le navigateur affiche un avertissement à la première visite, il suffit de l'accepter.

En développement, les appels vers `/api` sont transmis à l'API par Vite (voir `vite.config.ts`).

## Scripts

| Commande        | Rôle                                          |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Serveur de développement                      |
| `npm run build` | Vérification des types et build de production |
| `npm run lint`  | Vérification du code (ESLint et Stylelint)    |
| `npm run fix`   | Correction automatique du code                |

## Pages disponibles

| Route                 | Page                       | Données  |
| --------------------- | -------------------------- | -------- |
| `/`                   | Accueil public             | —        |
| `/login`, `/register` | Connexion, inscription     | Maquette |
| `/home`               | Accueil connecté           | Maquette |
| `/hunts`              | Liste des chasses          | API      |
| `/hunts/:id`          | Détail d'une chasse        | API      |
| `/runs`               | Mes chasses                | Maquette |
| `/runs/:id`           | Énigme en cours            | Maquette |
| `/score`              | Classement et statistiques | Maquette |
| `/profile`            | Profil                     | Maquette |
