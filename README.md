<div align="center">

# Catalogue

**Catalogue e-commerce en Nuxt, connecté à l'API [DummyJSON](https://dummyjson.com/)**<br>
Projet BUT3 (WR505D)

[Voir le site](https://wr505d-catalogue-umber.vercel.app/produits) · [Installation](#installation) · [Architecture](#architecture) · [Rapports](docs/lighthouse/README.md)

<p>
  <a href="https://github.com/Ugravis/wr505d-catalogue/actions/workflows/ci.yml"><img src="https://github.com/Ugravis/wr505d-catalogue/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <img src="https://img.shields.io/github/package-json/v/Ugravis/wr505d-catalogue" alt="Version">
  <a href="https://wr505d-catalogue-umber.vercel.app/produits"><img src="https://img.shields.io/badge/site-en_ligne-success?logo=vercel" alt="Site"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-tous_droits_r%C3%A9serv%C3%A9s-lightgrey" alt="Licence"></a>
</p>
<p>
  <img src="https://img.shields.io/badge/Nuxt_4-00DC82?logo=nuxt&logoColor=white" alt="Nuxt 4">
  <img src="https://img.shields.io/badge/Vue_3-4FC08D?logo=vuedotjs&logoColor=white" alt="Vue 3">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Pinia-FFD859?logo=pinia&logoColor=black" alt="Pinia">
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/shadcn--vue-000000?logo=shadcnui&logoColor=white" alt="shadcn-vue">
  <img src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" alt="Vitest">
  <img src="https://img.shields.io/badge/Playwright-2EAD33" alt="Playwright">
</p>

</div>

Recherche, filtres et tri de produits, fiche produit avec avis, comparateur, panier persistant avec promotions, connexion et tunnel de commande (paiement fictif).

## Liens

- Site : <https://wr505d-catalogue-umber.vercel.app/produits>
- Dépôt : <https://github.com/Ugravis/wr505d-catalogue>
- Rapports : [Lighthouse](docs/lighthouse/README.md) · [accessibilité](docs/accessibilite.md)
- [Plan des pages](docs/pages.md) · [CHANGELOG](CHANGELOG.md) · [usage de l'IA](docs/ai-usage/)

## Aperçu

| Catalogue | Fiche produit |
| --- | --- |
| ![Catalogue : recherche, catégories, filtres et tri](docs/screenshots/catalogue.png) | ![Fiche produit : galerie, prix, stock et ajout au panier](docs/screenshots/fiche-produit.png) |

| Comparateur | Mobile |
| --- | --- |
| ![Comparateur de trois produits](docs/screenshots/comparateur.png) | <img src="docs/screenshots/mobile.png" alt="Catalogue sur mobile, avec barre d'onglets" width="260"> |

## Stack technique

- ![Nuxt 4](https://img.shields.io/badge/Nuxt_4-00DC82?logo=nuxt&logoColor=white) ![Vue 3](https://img.shields.io/badge/Vue_3-4FC08D?logo=vuedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) [Nuxt 4](https://nuxt.com) / [Vue 3](https://vuejs.org) (`<script setup>`, TypeScript strict)
- ![Pinia](https://img.shields.io/badge/Pinia-FFD859?logo=pinia&logoColor=black) [Pinia](https://pinia.vuejs.org) pour la gestion d'état (panier, authentification)
- ![shadcn-vue](https://img.shields.io/badge/shadcn--vue-000000?logo=shadcnui&logoColor=white) ![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white) [shadcn-vue](https://www.shadcn-vue.com) / [Tailwind CSS 4](https://tailwindcss.com) pour le design
- ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white) ![Playwright](https://img.shields.io/badge/Playwright-2EAD33) [Vitest](https://vitest.dev) (tests unitaires et Nuxt) et [Playwright](https://playwright.dev) (tests end-to-end)
- ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?logo=eslint&logoColor=white) ESLint strict (`@typescript-eslint/no-explicit-any` en erreur — aucun `any` dans le code)

## Architecture

```mermaid
flowchart LR
  N[Navigateur] --> P["app/ : pages, composants, composables, stores"]
  P --> B["server/ : routes BFF Nitro"]
  B --> D[API DummyJSON]
```

| Dossier | Rôle |
| --- | --- |
| `app/pages`, `app/components` | Interface (`components/ui` : shadcn-vue) |
| `app/composables` | Chargement des données et logique réutilisable liée à Vue |
| `app/stores` | État Pinia : panier, authentification, tunnel, favoris, comparateur, historique, préférences |
| `app/utils` | Fonctions pures côté application (promotions, avis, comparaison…) |
| `server/api`, `server/routes` | BFF, sitemap et robots.txt |
| `server/utils` | Appels à DummyJSON, cookies de session |
| `shared/` | Code commun au client et au serveur |
| `types/dummyjson.ts` | Types de l'API externe |
| `test/`, `tests/e2e` | Vitest et Playwright |

## Choix techniques

| Choix | Justification |
| --- | --- |
| Rendu serveur (Nuxt) | Référencement, et panier ou préférences présents dès le premier rendu |
| BFF Nitro avec cache | DummyJSON ne filtre pas par prix : le serveur récupère la liste, filtre et recalcule la pagination |
| URL comme source de vérité | Recherche, filtres et tris sont partageables et conservés au rechargement |
| Pinia et cookies | Les cookies sont lus en SSR, contrairement à `localStorage`. Le panier ne stocke que identifiants et quantités (limite de 4 Ko) |
| Jetons en cookies `httpOnly` | Inaccessibles au JavaScript de la page. Un seul rafraîchissement pour plusieurs 401 simultanés |
| Décodage défensif des cookies | Un cookie invalide est ignoré au lieu de faire planter la page |
| Logique métier en fonctions pures | Testable sans Vue ; montants calculés en centimes |
| shadcn-vue et Tailwind CSS | Composants accessibles dont le code reste modifiable dans le dépôt |
| Vitest et Playwright (axe) | Règles métier en tests unitaires, parcours et accessibilité sur le build de production |

## Rôles équipe

| Contributeur | Périmètre |
| --- | --- |
| Ulysse Pennetier | Catalogue (recherche, filtres, tris), panier, authentification, produits vus récemment, design et responsive, accessibilité, releases et hotfix |
| Valentin Babic | Fiche produit, moteur de promotions, comparateur, avis clients |

## Installation

```bash
npm install
```

## Développement

```bash
npm run dev
```

L'application est servie sur `http://localhost:3000`.

### Avis produits

DummyJSON ne renvoie que quelques avis par produit. Pour une démonstration, `NUXT_DEMO_REVIEWS=true` remplace les avis de chaque fiche par ceux de `tests/fixtures/reviews.json` (60 avis) :

```bash
NUXT_DEMO_REVIEWS=true npm run dev            # bash
$env:NUXT_DEMO_REVIEWS='true'; npm run dev    # PowerShell
```

- Pourcentages de l'histogramme : méthode du plus fort reste. Chaque part est arrondie à l'entier inférieur, puis les points manquants vont aux plus grands restes (à égalité, à la meilleure note) : le total fait toujours 100 %.
- RGPD : l'e-mail des auteurs est retiré par le BFF (`server/utils/reviews.ts`), il n'est présent ni dans l'API, ni dans le HTML.

### Tunnel de commande

- `/commande?etape=…` : une étape dont les prérequis manquent renvoie à la plus proche accessible.
- Un invité est redirigé vers `/connexion?redirect=/commande` (étape 2), puis revient au tunnel.
- La saisie est gardée dans `sessionStorage` (jamais dans un cookie), effacée après la commande et à la déconnexion. Les coordonnées sont validées par le BFF, mais pas transmises à DummyJSON.
- Le paiement est fictif : aucun numéro n'est demandé.
- Le panier du compte est fusionné à **chaque** connexion. DummyJSON ne persiste rien : `GET /carts/user/{id}` renvoie toujours le même panier, même après une commande, et `POST /carts/add` toujours le même numéro.

### Référencement

- `NUXT_PUBLIC_SITE_URL` : origine publique du site (ex. `https://champashop.fr`), utilisée pour les URL canoniques, le partage et le sitemap. À définir en production ; par défaut, l'origine de la requête.
- `/sitemap.xml` et `/robots.txt` sont générés par le serveur. Le sitemap liste le catalogue, les catégories et les fiches produit.
- URL canonique : seuls la catégorie et la page sont conservés, pas les tris, les prix ni les filtres d'avis.
- Fiche produit : données structurées `Product` et `BreadcrumbList`.
- Les libellés DummyJSON issus de listes fermées (catégories, garantie, livraison, disponibilité) sont traduits dans `app/utils/productLabels.ts`. Les descriptions et les avis restent en anglais, balisés `lang="en"`.

## Build & prévisualisation

```bash
npm run build
npm run preview
```

## Qualité & tests

```bash
npm run lint          # ESLint
npm run typecheck     # vue-tsc
npm run test          # Vitest (unitaires + Nuxt)
npm run test:coverage # Vitest avec couverture
npm run test:e2e      # Playwright, sur le build de production (après npm run build)
npm run lighthouse    # Rapports Lighthouse dans docs/lighthouse (après npm run build)
npm run check-all     # lint + typecheck + test:coverage
```

`test:e2e` et `lighthouse` utilisent le Chromium de Playwright : `npx playwright install chromium`. Compte rendu : [`docs/accessibilite.md`](docs/accessibilite.md).

## Conventions de contribution

- **Gitflow** : branches `main` et `develop` protégées (jamais de commit direct), développement sur des branches `feature/<n°>-<description>`.
- **Conventional Commits** pour les messages de commit (`feat`, `fix`, `docs`, `chore`, `test`, …).
- **Principes SOLID** pour l'architecture du code.
- Utilisation de milestones et labels GitHub pour le suivi.
- Les pull requests sont gérées par le mainteneur du projet.

## Traçabilité de l'usage de l'IA

Chaque prompt adressé à un outil d'IA générative dans le cadre de ce projet est consigné dans [`docs/ai-usage/`](docs/ai-usage/) (un fichier par contributeur), avec la date, le prompt, les réponses aux questions posées par l'agent, et un résumé du résultat.

## Dépôt

[github.com/Ugravis/wr505d-catalogue](https://github.com/Ugravis/wr505d-catalogue)
