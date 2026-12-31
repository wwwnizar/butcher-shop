# T09 : Panier

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (boutique), [frontend.md](../frontend.md) (state) |
| **Dépend de** | [T06](T06-store-catalog.md) et [T08](T08-delivery-settings.md) |

## Quoi : qu'est-ce qu'on construit ?

Le client réunit plusieurs produits avec leurs poids, les modifie et voit le total approximatif, livraison comprise, avant de commander.

**Dans la tâche :**

- « Ajouter au panier » depuis la page produit, et le compteur du panier dans le layout.
- La page panier : modification du poids, suppression, total et frais de livraison.
- Le panier survit à la fermeture du navigateur.

**Hors de la tâche :**

- La page de confirmation de commande : dans [T10](T10-checkout.md). D'ici là, le bouton est désactivé avec la mention que les commandes n'ont pas encore commencé.
- Le même panier sur plusieurs appareils : le panier est dans le navigateur, décision de `product.md`.

## Pourquoi : pour quelle raison ?

**Le problème :** le client peut voir un produit et son prix, mais ne peut pas composer une commande complète.

**Pourquoi c'est un problème :** un acheteur de viande prend souvent plusieurs produits. Sans panier, il passerait une commande par produit, chacune avec ses frais de livraison.

## Étapes de travail

1. **Stockage :** `lib/cartStorage.ts` lit et écrit `localStorage` et rejette tout contenu mal formé.
2. **State :** `CartProvider` et `hooks/useCart.ts`, car le compteur, la page produit et la page panier en ont besoin.
3. **Ajout :** un bouton dans `ProductPage` avec `WeightPicker`, et un message de confirmation avec un lien vers le panier.
4. **Container :** `CartPage`, dont le loader récupère les produits et les réglages de livraison aux prix actuels.
5. **Components :** `components/cart` avec `CartItem` et `CartSummary`.

## Questions ouvertes : questions métier

Aucune.

## Décisions techniques

- **Le panier ne stocke que le numéro du produit et le poids :** le prix et le nom viennent à chaque fois du serveur, aucun ancien prix n'est affiché.
- **Un même produit ajouté deux fois est regroupé sur une ligne,** sans dépasser le disponible.
- **Plusieurs onglets ouverts :** `useSyncExternalStore` avec l'événement `storage`, pour qu'un onglet n'efface pas les ajouts d'un autre.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Ajouter 1250 grammes à 16 € et un kilo à 45 € affiche 65,00 € de viande, puis les frais de livraison, puis le total.
- [x] Ajouter de nouveau le même produit augmente le poids sur la même ligne.
- [x] Le panier reste après fermeture du navigateur, connexion et déconnexion.
- [x] Un changement de prix dans l'admin apparaît dans le panier après refresh.
- [x] Un produit masqué ou épuisé est signalé dans le panier, n'est pas compté, et la confirmation est bloquée tant qu'il n'est pas retiré.
- [x] Un poids devenu supérieur au disponible affiche le disponible actuel et n'est pas modifié à l'insu du client.
- [x] Il est écrit à côté du total qu'il est approximatif et fixé après la pesée.
- [x] Un contenu corrompu dans `localStorage` ouvre un panier vide sans erreur.
- [x] Des modifications dans deux onglets ne font perdre aucun produit.
- [x] Le panier vide propose un lien vers les produits ; chargement et erreur sont corrects.
- [x] Tailles 360, 390, 768 et 1280, clavier, et compteur lu par les lecteurs d'écran.

Après le déploiement (Published) :

- [ ] Ajout, modification et suppression sur la boutique en ligne depuis un mobile, et le panier reste après fermeture du navigateur.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
