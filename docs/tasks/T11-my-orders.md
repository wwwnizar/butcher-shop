# T11 : Commandes du client

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (commandes) |
| **Dépend de** | [T10](T10-checkout.md) |

## Quoi : qu'est-ce qu'on construit ?

Le client voit toutes ses commandes et le statut de chacune, le poids réel et le total final après la découpe, et annule la commande avant le début de la préparation.

**Dans la tâche :**

- La liste des commandes, et le détail complet sur la page de la commande.
- L'annulation d'une commande `new`, avec retour du stock.

**Hors de la tâche :**

- Modifier une commande après confirmation : on annule et on recommande.
- Messages à chaque changement de statut : nécessitent un service externe, et le magasin appelle le client.

## Pourquoi : pour quelle raison ?

**Le problème :** après confirmation, le client ne peut ni revenir à sa commande ni savoir où elle en est.

**Pourquoi c'est un problème :** il appellera le magasin pour tout. Le total change après la pesée : s'il ne le voit pas avant la réception, il découvrira un autre montant à sa porte. Et s'il a commandé par erreur, la viande reste réservée et personne d'autre ne peut l'acheter.

## Étapes de travail

1. **Service :** `listMyOrders` et `cancelOrder` dans `orders.service.ts`. L'annulation change le statut sous condition, puis rend le stock dans la même transaction. L'administrateur utilisera la même fonction dans T12.
2. **Routes :** `GET /api/orders` et `POST /api/orders/:id/cancel`.
3. **Containers :** `OrdersPage`, et `OrderPage` enrichie du statut, des poids et de l'annulation.
4. **Components :** `components/orders` avec `OrderCard`, `OrderStatus` et `OrderItems`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Jusqu'à quand le client peut-il annuler ? | Tant que la commande est `new`, avant la découpe | Validé (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Quantité rendue = poids réel s'il est saisi, sinon le poids demandé :** c'est ce qui a réellement été déduit.
- **La page se met à jour quand le client revient sur l'onglet :** suffisant pour suivre une commande, sans requêtes continues.
- **Liste paginée :** 20 commandes à la fois, les plus récentes d'abord.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Le client ne voit que ses commandes ; liste, détail et annulation de la commande d'autrui lui sont fermés.
- [x] Annuler une commande `new` rend la même quantité pour chaque produit et enregistre un mouvement `order_cancelled`.
- [x] Deux annulations simultanées de la même commande ne rendent le stock qu'une fois.
- [x] L'annulation en `preparing` ou après est refusée par l'API avec un message compréhensible, et la page affiche le nouveau statut.
- [x] Avant la pesée, il est écrit « approximatif ». Après pesée de toutes les lignes, on voit le poids demandé, le poids réel et le total final.
- [x] Les noms des statuts sont en français et compréhensibles, et le statut ne repose pas sur la couleur seule.
- [x] L'annulation demande d'abord une confirmation.
- [x] Client sans commandes, chargement, erreur, et tailles 360, 390, 768 et 1280.

Après le déploiement (Published) :

- [ ] La page « Mes commandes » s'ouvre pour un compte client sur la boutique en ligne et affiche l'état vide.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
