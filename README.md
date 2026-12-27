# Catalogue

Projet BUT3 (WR505D) : catalogue e-commerce développé avec Nuxt 3/Vue 3, consommant l'API [DummyJSON](https://dummyjson.com/) pour les produits et l'authentification. Fonctionnalités principales : recherche/filtres/tri de produits, fiche produit, panier avec persistance par cookie, moteur de promotions, authentification (connexion/compte).

## Stack technique

- [Nuxt 4](https://nuxt.com) / [Vue 3](https://vuejs.org) (`<script setup>`, TypeScript strict)
- [Pinia](https://pinia.vuejs.org) pour la gestion d'état (panier, authentification)
- [shadcn-vue](https://www.shadcn-vue.com) / [Tailwind CSS 4](https://tailwindcss.com) pour le design
- [Vitest](https://vitest.dev) (tests unitaires et Nuxt) et [Playwright](https://playwright.dev) (tests end-to-end)
- ESLint strict (`@typescript-eslint/no-explicit-any` en erreur — aucun `any` dans le code)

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
