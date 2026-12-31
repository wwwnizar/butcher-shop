# T04 : Stock

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (stock), [database.md](../database.md) (`stock_movements`) |
| **Dépend de** | [T03](T03-admin-catalog.md) |

## Quoi : qu'est-ce qu'on construit ?

Le boucher voit la quantité disponible de chaque produit en kilos, enregistre une entrée, une perte ou une correction d'inventaire, et voit qui a changé quoi et quand.

**Dans la tâche :**

- Table `stock_movements`.
- Enregistrement des entrées, pertes et corrections.
- Le solde dans la liste des produits, et l'historique des mouvements par produit.

**Hors de la tâche :**

- Les mouvements de vente, d'annulation et d'écart de poids : faits avec les commandes dans T10, T11 et T12.
- L'alerte des produits bientôt épuisés : partie des statistiques après le lancement.

## Pourquoi : pour quelle raison ?

**Le problème :** tous les produits ont un stock nul et rien ne permet de le changer.

**Pourquoi c'est un problème :** la boutique affichera tout « Indisponible ». Si le solde change sans historique, le boucher ne saura pas d'où vient l'écart entre l'inventaire et le site : vente, perte ou erreur.

## Étapes de travail

1. **Couche data :** `stock_movements` avec ses contraintes dans `contract.prisma`, migration nommée `stock`. La colonne `order_id` est ajoutée dans T10 avec la table des commandes.
2. **Repository :** `stock.repository.ts` avec `addStock` et `deductStock` conditionné au solde, l'enregistrement du mouvement et la lecture de l'historique.
3. **Service :** `stock.service.ts` change le solde et enregistre le mouvement dans la même transaction.
4. **Routes :** `/api/admin/stock-movements` pour enregistrer et consulter.
5. **Admin :** le solde dans `ProductsPage`, et un nouveau container `ProductStockPage` avec le formulaire et l'historique.
6. **Components :** `components/stock/StockForm` et `StockMovementsList`, et `lib/weight.ts` pour convertir entre kilos et grammes.

## Questions ouvertes : questions métier

Aucune. Les règles de stock sont validées (2026-12-29).

## Décisions techniques

- **Les six motifs de mouvement dans le `CHECK` dès maintenant :** pour ne pas changer la contrainte à chaque tâche de commandes.
- **Correction par solde compté :** le boucher saisit ce qu'il a trouvé, le serveur calcule l'écart. La requête porte le solde affiché ; s'il a changé entre-temps, elle est refusée avec `STOCK_CHANGED` et le nouveau solde est affiché.
- **Ici le poids est n'importe quel nombre de grammes :** les multiples de 250 ne sont une règle que pour la commande du client.
- **Historique paginé :** 50 mouvements à la fois.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Une entrée de 20 kg sur un solde nul donne 20 kg, et apparaît dans l'historique avec le motif, le nom et l'heure de Paris.
- [x] Une perte supérieure au solde est refusée, sans changer le solde ni l'historique.
- [x] Une correction de 20 à 18,5 kg enregistre un mouvement de -1500 grammes.
- [x] Une correction avec le même solde n'enregistre pas de mouvement et indique qu'il n'y a pas d'écart.
- [x] Une correction sur un solde modifié après l'ouverture de la page est refusée.
- [x] Deux pertes simultanées sur un solde suffisant pour une seule : une seule réussit.
- [x] La somme des mouvements égale le solde de chaque produit après tous les cas ci-dessus.
- [x] Les motifs propres aux commandes, comme `sale`, sont refusés par cet endpoint.
- [x] Le visiteur obtient 401 et le client 403.
- [x] États chargement, vide et erreur, et tailles 360, 390, 768 et 1280.

Après le déploiement (Published) :

- [ ] Le propriétaire du projet a enregistré une vraie entrée sur un produit, avec solde et historique corrects sur l'admin en ligne.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
