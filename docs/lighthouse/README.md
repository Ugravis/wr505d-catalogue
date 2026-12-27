# Rapports Lighthouse

Générés par `npm run lighthouse` sur le build de production : mode navigation, mobile, catégorie accessibilité. Seuil bloquant en CI : 95.

`/` redirige vers `/produits` : l'accueil et le catalogue sont la même page.

| Rapport | URL | Titre de la page | Accessibilité |
| --- | --- | --- | --- |
| [accueil](accueil.html) | `/` | Produits | 100 |
| [catalogue](catalogue.html) | `/produits` | Produits | 100 |
| [commande-1-panier](commande-1-panier.html) | `/commande?etape=panier` | Étape 1 sur 5 – Panier · ChampaShop | 100 |
| [commande-2-connexion](commande-2-connexion.html) | `/connexion?redirect=/commande` | Étape 2 sur 5 – Connexion · ChampaShop | 100 |
| [commande-3-coordonnees](commande-3-coordonnees.html) | `/commande?etape=coordonnees` | Étape 3 sur 5 – Coordonnées · ChampaShop | 100 |
| [commande-4-paiement](commande-4-paiement.html) | `/commande?etape=paiement` | Étape 4 sur 5 – Livraison et paiement · ChampaShop | 100 |
| [commande-5-confirmation](commande-5-confirmation.html) | `/commande?etape=confirmation` | Étape 5 sur 5 – Confirmation · ChampaShop | 100 |
| [comparateur](comparateur.html) | `/comparer?ids=1,2,3` | Comparateur de produits | 100 |
| [fiche-produit](fiche-produit.html) | `/produits/1` | Essence Mascara Lash Princess | 100 |
