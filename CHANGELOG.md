# Changelog

Toutes les évolutions notables de ce projet sont documentées dans ce fichier.

## [0.3.1] - 2026-12-27

### Ajouts

- Pied de page : lien GitHub, équipe, cadre du cours et version du site (#47).

### Documentation

- README : liens, captures d'écran, architecture, choix techniques, rôles et badges (#47).

## [0.3.0] - 2026-12-27

### Ajouts

- Avis clients sur les fiches produit, avec histogramme SVG cliquable ; les e-mails des auteurs sont retirés côté serveur.
- Tunnel de commande `/commande` et fusion du panier du compte avec le panier invité à la connexion (#38).
- Accessibilité : lien d'évitement, focus visible, noms accessibles, gestion du focus et des erreurs dans le panier et le tunnel, rapport d'accessibilité (#40).
- Design « Pétale » : nouveau thème, navigation avec barre d'onglets mobile, panneau de filtres mobile et page d'erreur dédiée.
- Réglages d'affichage et thème suivant le système.
- Favoris persistés par cookie, suggestions de recherche et produits de la même catégorie.
- Référencement : URL canoniques, données structurées, sitemap et images de partage.
- Prix en euros et libellés produits en français.

### Qualité

- Couverture de 90 % imposée sur le moteur de promotions, parcours Playwright (commande invité, mobile, recherche, SEO, axe) (#41).
- Seuil Lighthouse d'accessibilité de 95 bloquant en CI.

## [0.2.0] - 2026-12-16

### Ajouts

- Comparateur de produits : bouton « Comparer » (3 produits maximum), barre de comparaison persistante, page `/comparer` avec tableau accessible, meilleures valeurs signalées, option « Afficher uniquement les différences » et lien partageable (#31).
- Produits vus récemment : historique de 10 produits maximum persisté par cookie, affiché sur `/produits` et en bas des fiches, avec bouton « Effacer l'historique », alimenté par un endpoint BFF `/api/products/summaries` (#33).

## [0.1.1] - 2026-12-14

### Corrections

- Le site ne plante plus au démarrage quand un cookie `cart` ou `cart-promo` invalide est présent (par exemple laissé par un autre projet sur `localhost`) : le contenu est validé et ignoré s'il est mal formé (#27).

## [0.1.0] - 2026-10-12

### Ajouts

- Page catalogue `/produits` avec recherche plein texte (debounce), pagination et gestion des états (chargement, vide, erreur).
- Filtres (catégorie, prix min/max) et tri (prix, note, titre) via un BFF Nitro avec cache serveur.
- Page de fiche produit avec états de stock, SEO et vraie page 404.
- Affichage du nombre de stock pour tous les produits.
- Panier Pinia avec persistance par cookie, gestion de quantité limitée au stock, navbar avec badge.
- Panneau latéral du panier sur ordinateur, avec bascule vers la vue pleine page.
- Moteur de promotions pur avec tests d'acceptation, intégré au panier (badges, remise par ligne de produit, remise beauté dès 3 articles, code promo, seuil de livraison offerte).
- Authentification DummyJSON : routes BFF login/me/refresh/logout, store Pinia, pages connexion/compte, rafraîchissement de token en single-flight, middleware de protection de route.
- Navbar avec nom de la boutique, lien profil/connexion et bascule de thème sombre.
- Pied de page du site.
- Bannière de livraison offerte, repliable.
- Logo (pictogramme fleur) à côté du nom de la boutique.
- Mise en forme des filtres dans une carte, sur une seule ligne, avec barre de recherche étendue.

### Corrections

- Détection d'erreur dans le composable `useProducts`.
- Confirmation avant vidage du panier, libellé de quantité visible, affichage des erreurs de stock.
- Suppression du badge de pourcentage de remise sur les fiches produit.
- Persistance du code promo au rechargement, affichage du seuil de livraison offerte, conservation des filtres au retour vers le catalogue depuis une fiche produit.

### Divers

- Mise en place de Pinia, ESLint, Vitest, TypeScript strict.
- Mise en place de la CI GitHub Actions et du template de pull request.
- Script `check-all` (lint + typecheck + couverture de tests).
