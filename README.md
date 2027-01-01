![Page d'accueil de Cadence](docs/images/landing.png)

# Cadence

**Donnez du rythme à vos projets.**

Cadence est une application de gestion de projet pour les équipes. Elle réunit les projets, les tâches et les membres d'une équipe dans un même espace de travail : on planifie, on assigne, on suit l'avancement, et chacun reçoit un rappel par e-mail avant ses échéances.

## Fonctionnalités

- **Workspaces et rôles** : un espace par équipe ou par client, avec des membres administrateurs ou simples membres. Les invitations passent par Clerk.
- **Projets** : statut (actif, en préparation, terminé, en pause, annulé), priorité, dates de début et de fin, responsable, membres et progression.
- **Tâches** : type (tâche, bug, fonctionnalité, amélioration, autre), priorité, échéance et personne assignée. Le statut se change en un clic (à faire, en cours, terminée).
- **Commentaires** : une discussion par tâche.
- **Calendrier et analytics** : les échéances dans un calendrier, et des graphiques de répartition par statut, type et priorité.
- **E-mails automatiques** : un e-mail à l'assignation d'une tâche, puis un rappel le jour de l'échéance si elle n'est pas terminée.
- **Landing page et onboarding** : une page d'accueil publique avec une démo animée de l'app, des pages de connexion et d'inscription aux couleurs de Cadence, et un parcours guidé pour créer son premier workspace.
- **Mode clair et sombre**.

## Stack technique

| Partie | Technologies |
|---|---|
| Client | React 19, Vite, Tailwind CSS 4, Redux Toolkit, React Router 7, Recharts, lucide-react |
| Serveur | Node.js, Express 5, Prisma 7, Joi, helmet, express-rate-limit |
| Base de données | PostgreSQL (Neon) |
| Authentification | Clerk (utilisateurs et organisations) |
| Tâches de fond | Inngest (synchronisation Clerk, e-mails et rappels) |
| E-mails | Nodemailer via le SMTP de Brevo |
| Tests | Vitest et Testing Library |
| Hébergement | Vercel |

## Architecture

```
Navigateur (React)
   │  requêtes authentifiées (jeton Clerk)
   ▼
API Express ── Prisma ──► PostgreSQL (Neon)
   │
   └── /api/inngest ◄── Inngest ◄── événements Clerk
                          │          (utilisateurs, organisations, invitations)
                          └──► e-mails via Brevo (assignation, rappels)
```

- Clerk gère les comptes et les organisations. Un workspace Cadence correspond à une organisation Clerk.
- Les événements Clerk (création ou modification d'un utilisateur, d'une organisation, invitation acceptée) sont envoyés à Inngest, qui les recopie dans la base via Prisma. Un workspace créé dans Clerk apparaît donc dans la base quelques secondes plus tard ; l'onboarding attend ce moment avant d'ouvrir le dashboard.
- Toutes les routes `/api/*` (sauf `/api/inngest`) exigent un utilisateur connecté et sont limitées en nombre de requêtes par utilisateur.

## Structure du dépôt

```
.
├── client/                 Application React (Vite)
│   ├── public/             Favicons
│   ├── src/
│   │   ├── components/     Composants (sidebar, dialogues, démo animée…)
│   │   ├── configs/        Client API, nom de l'app, thème Clerk
│   │   ├── features/       Slices Redux (workspaces, thème)
│   │   └── pages/          Landing, connexion, onboarding, dashboard, projets…
│   └── vercel.json         Réécriture de toutes les routes vers index.html
├── server/                 API Express
│   ├── controllers/        Logique des routes et contrôles d'accès
│   ├── routes/             Workspaces, projets, tâches, commentaires
│   ├── inngest/            Fonctions Inngest (synchronisation Clerk, e-mails)
│   ├── prisma/             Schéma de la base
│   ├── utils/              Schémas de validation Joi
│   └── vercel.json
└── docs/images/            Captures utilisées dans ce README
```

## Installation

### Prérequis

- Node.js 22 ou plus récent
- Une base PostgreSQL (par exemple un projet Neon)
- Une application Clerk avec les organisations activées
- Un compte Inngest (le serveur de dev Inngest suffit en local)
- Un compte Brevo pour l'envoi des e-mails

### 1. Installer les dépendances

```bash
cd server && npm install
```

```bash
cd client && npm install
```

L'installation du serveur génère aussi le client Prisma.

### 2. Configurer les variables d'environnement

Copiez les fichiers d'exemple, puis renseignez les valeurs :

```bash
cp server/.env.example server/.env
```

```bash
cp client/.env.example client/.env
```

Serveur (`server/.env`) :

| Variable | Rôle |
|---|---|
| `PORT` | Port de l'API (5000 par défaut) |
| `CLIENT_URL` | URL du client, autorisée par CORS |
| `DATABASE_URL` | Chaîne de connexion PostgreSQL |
| `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | Clés Clerk, lues par `@clerk/express` |
| `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY` | Clés Inngest, inutiles avec le serveur de dev Inngest |
| `SMTP_USER`, `SMTP_PASS` | Identifiants SMTP Brevo |
| `SENDER_EMAIL` | Adresse d'expédition des e-mails |

Client (`client/.env`) :

| Variable | Rôle |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clé publique Clerk |
| `VITE_BASEURL` | URL de l'API, par exemple `http://localhost:5000` |

### 3. Créer les tables

Le projet n'a pas encore de migrations Prisma : le schéma est appliqué directement à la base.

```bash
cd server && npx prisma db push
```

### 4. Lancer l'application

API, sur http://localhost:5000 :

```bash
cd server && npm run server
```

Client, sur http://localhost:5173 :

```bash
cd client && npm run dev
```

Serveur de dev Inngest, qui exécute les fonctions de `server/inngest` :

```bash
npx inngest-cli@latest dev -u http://localhost:5000/api/inngest
```

Pour que les utilisateurs et les workspaces créés dans Clerk arrivent dans la base, les événements Clerk doivent être transmis à Inngest (intégration Clerk d'Inngest, ou webhook Clerk vers Inngest). Sans cette connexion, l'onboarding reste en attente après la création d'un workspace.

## Scripts

| Dossier | Commande | Rôle |
|---|---|---|
| `client` | `npm run dev` | Serveur de développement Vite |
| `client` | `npm run build` | Build de production dans `client/dist` |
| `client` | `npm run preview` | Sert le build de production en local |
| `client` | `npm run lint` | ESLint |
| `client` | `npm test` | Tests Vitest |
| `server` | `npm run server` | API avec rechargement automatique (nodemon et tsx) |
| `server` | `npm start` | Génère le client Prisma et lance l'API |
| `server` | `npm test` | Tests Vitest |

## Tests

```bash
cd client && npm test
```

```bash
cd server && npm test
```

- Client : tests du slice Redux des workspaces.
- Serveur : tests des contrôles d'accès (modification de projet, ajout de membre, mise à jour de tâche), avec Prisma simulé : aucune base n'est nécessaire.

## Déploiement

Le client et l'API sont deux projets Vercel distincts :

- **Client** : dossier racine `client`. Le fichier `client/vercel.json` renvoie toutes les routes vers `index.html`, ce qui permet d'actualiser n'importe quelle page de l'app.
- **API** : dossier racine `server`, configuré par `server/vercel.json`.

Renseignez les mêmes variables d'environnement que ci-dessus dans chaque projet Vercel. `VITE_BASEURL` doit pointer vers l'URL de l'API, et `CLIENT_URL` vers celle du client. En production, l'endpoint Inngest est `https://<url-de-l-api>/api/inngest`.

## Branches

- `main` : version en production, déployée par Vercel.
- `develop` : intégration des nouveautés.
- `feat/…`, `fix/…`, `chore/…` : une branche par changement, fusionnée dans `develop` par pull request, puis `develop` est fusionnée dans `main`.
