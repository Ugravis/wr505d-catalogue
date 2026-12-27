# Compte rendu d'accessibilité

Tests du 27/12/2026 sur le build de production, thèmes clair et sombre.

## Lighthouse

Score de 100 en accessibilité sur les 9 pages auditées (mobile, mode navigation) : voir [les rapports](lighthouse/README.md). `npm run lighthouse` les régénère, et la CI échoue sous 95.

Lighthouse CI n'est pas utilisé : il ne peut pas atteindre les dernières étapes du tunnel, qui dépendent de la session et du `sessionStorage` de l'onglet. Le script [`scripts/lighthouse.mjs`](../scripts/lighthouse.mjs) parcourt donc le tunnel et audite chaque étape dans le même onglet.

## Parcours clavier

Parcours automatisés dans Chromium avec de vraies frappes (Tab, Entrée, Espace) :

| Parcours | Résultat |
| --- | --- |
| Lien d'évitement, premier élément focusable | Focus placé sur le contenu principal |
| Tunnel complet, de la connexion à la confirmation | Focus sur le `<h1>` et `<title>` à jour à chaque étape |
| Formulaire vide, puis lien du récapitulatif | Focus sur le récapitulatif, puis sur le champ |
| Identifiants invalides, échec réseau à la commande | Erreur dans une région live, focus conservé sur le bouton |
| Session expirée au paiement | Reconnexion, puis retour au paiement avec la saisie conservée |
| Modification et retrait d'un article du panier | Focus conservé |
| Tabulation sur le panier, la connexion, le catalogue et une fiche produit | Contour de 2 px sur chaque élément, aucun piège |

## Lecteur d'écran

**À faire** : test rapide avec VoiceOver ou NVDA. Aucun test avec un lecteur d'écran n'a encore été réalisé.

- [ ] Changement d'étape : titre de l'étape lu
- [ ] Formulaire invalide : récapitulatif lu, puis message lu sur chaque champ
- [ ] Identifiants invalides : « Identifiants invalides. » annoncé
- [ ] Connexion : message de fusion du panier annoncé

## Problèmes trouvés et corrigés

| Problème | Correction |
| --- | --- |
| Langue de la page absente | `lang="fr"` |
| Focus peu visible (anneau gris translucide) | Contour opaque de 2 px, de la couleur du texte |
| Modifier une quantité recréait la liste du panier et perdait le focus | Lignes conservées pendant le rechargement |
| Vider le champ quantité supprimait l'article | Champ vide ignoré pendant la saisie |
| Focus perdu après le retrait d'un article ou la fermeture d'un bandeau | Focus replacé dans le panier ou le contenu principal |
| Bouton désactivé pendant l'envoi, qui perdait le focus | `aria-disabled` |
| Erreurs du panier et ajout au panier non annoncés | Régions live |
| Boutons du panier au nom identique d'un article à l'autre | Nom du produit dans le libellé |
| Vert, orange et rouge des textes trop clairs | Teintes plus foncées |
| Niveaux de titre sautés, `<h1>` absent de la connexion et du compte | Hiérarchie corrigée |
| `<dl>` des totaux invalide (détecté par Lighthouse) | Structure `dt`/`dd` corrigée |
| Libellés anglais (« Next », « Previous », « Close ») | Traduits |
| Bordure des champs de formulaire sous le contraste de 3:1 | Teinte plus foncée : 4,4:1 sur fond blanc, 3,2:1 sur fond rose |

## Réglages proposés

Le panneau « Accessibilité » s'ouvre depuis l'en-tête et le pied de page. Les réglages sont enregistrés dans un cookie et appliqués dès le rendu serveur.

| Réglage | Effet |
| --- | --- |
| Thème | Système (par défaut), clair ou sombre |
| Taille du texte | 100 %, 112,5 % ou 125 % |
| Contraste renforcé | Textes et bordures plus marqués |
| Texte espacé | Lettres, mots et lignes plus écartés |
| Liens soulignés | Liens repérables sans la couleur |
| Animations réduites | Coupe les animations, comme le réglage du système |

## Contrôle automatique

`tests/e2e/accessibility.spec.ts` analyse 10 pages avec axe (WCAG 2.2 AA), en thème clair et sombre, sur ordinateur et mobile. Une violation fait échouer la CI, en complément du seuil Lighthouse.
