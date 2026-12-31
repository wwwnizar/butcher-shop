# T12 : Gestion des commandes

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (poids réel, commandes), [database.md](../database.md) |
| **Dépend de** | [T11](T11-my-orders.md) |

## Quoi : qu'est-ce qu'on construit ?

Le boucher voit les commandes, ouvre une commande avec l'adresse et le numéro du client, saisit le poids réel après la découpe, la fait passer de la préparation à la livraison puis à la remise, ou l'annule.

**Dans la tâche :**

- La liste des commandes avec filtre par statut, et la page de détail.
- La saisie et la correction du poids réel, le total final et l'écart de stock.
- Le changement de statut et l'annulation, y compris après le départ en livraison si le client refuse.

**Hors de la tâche :**

- L'alerte de nouvelle commande : dans [T13](T13-order-alerts.md).
- Les statistiques : après le lancement, la commande fonctionne sans elles.

## Pourquoi : pour quelle raison ?

**Le problème :** les commandes sont enregistrées dans la base, sans écran pour les voir ou les traiter.

**Pourquoi c'est un problème :** une commande que personne ne voit n'est pas livrée. Le client paie le poids réel : calculé sur papier hors du système, le montant et le stock seraient faux.

## Étapes de travail

1. **Repository :** la liste avec filtre, le changement de statut sous condition, la saisie du poids sous condition.
2. **Service :** `recordActualWeight` et `changeStatus`, les transitions autorisées en un seul endroit, et `cancelOrder` étendue à l'administrateur.
3. **Routes :** `/api/admin/orders` pour la liste et le détail, le poids réel par ligne, le statut et l'annulation.
4. **Containers :** `OrdersPage` avec le filtre dans l'URL, et `OrderPage`.
5. **Components :** `components/orders` avec `OrdersTable`, `ActualWeightForm` et `OrderActions`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Y a-t-il une limite au dépassement du poids réel ? | Non, le client sait que le total est approximatif | Aucune limite (2026-12-29) |
| Le client refuse la livraison ? | L'administrateur annule, la viande revient au stock, et ce qui est invendable est enregistré en perte | L'administrateur annule (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **La saisie du poids commence par une mise à jour de la commande à condition qu'elle soit en `preparing` :** pesée, annulation et changement de statut d'une même commande s'enchaînent ainsi, sans perdre d'écart de stock.
- **L'écart est calculé depuis le dernier poids saisi :** une correction de 1300 à 1280 ne rend que 20 grammes.
- **La requête porte le statut vu à l'écran :** s'il a changé depuis un autre appareil, elle est refusée et le nouveau statut s'affiche.
- **Dans le message d'annulation après départ en livraison :** un rappel d'enregistrer une perte si la viande n'est plus vendable.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Commande de 1250 grammes à 16 € avec un poids réel de 1300 : la viande coûte 20,80 € et le stock baisse de 50 grammes de plus.
- [x] Avec un réel de 1200 : la viande coûte 19,20 € et 50 grammes reviennent. La correction de 1300 à 1280 n'en rend que 20.
- [x] Les frais de livraison ne changent pas avec le poids, et le total final = viande réelle + frais.
- [x] Un surplus que le stock ne couvre pas est refusé, sans changer la commande ni le stock.
- [x] La saisie du poids hors `preparing` est refusée, de même qu'un poids nul ou négatif.
- [x] Une commande avec une ligne non pesée ne passe pas à `out_for_delivery`.
- [x] Toute transition absente du schéma des statuts est refusée ; `delivered` et `cancelled` sont définitifs.
- [x] L'annulation depuis `new`, `preparing` et `out_for_delivery` rend la quantité réellement déduite, une seule fois.
- [x] Saisie du poids et annulation simultanées : la somme des mouvements reste égale au solde.
- [x] Le client voit le statut, le poids et le total final dans « Mes commandes ».
- [x] Le client obtient 403 sur tout `/api/admin/orders`, et le visiteur 401.
- [x] Tout le parcours depuis un mobile de 360 de large : ouvrir la commande, appeler le client, peser, passer en livraison. Et tailles 390, 768 et 1280.

Après le déploiement (Published) :

- [ ] La page des commandes s'ouvre pour le propriétaire du projet sur l'admin en ligne avec l'état vide, et `/api/admin/orders` répond 401 sans connexion.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
