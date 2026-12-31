# T13 : Alerte de commande et ouverture des commandes

| | |
| --- | --- |
| **Statut** | To Do |
| **Partie** | Backend + Admin + Store |
| **Branche** | `t13-order-alerts` |
| **Spécifications** | [product.md](../product.md) (admin, livraison) |
| **Dépend de** | [T12](T12-admin-orders.md) |

## Quoi : qu'est-ce qu'on construit ?

L'appareil du magasin émet un son dès qu'une nouvelle commande arrive, et le boucher ouvre et ferme la prise de commandes avec un bouton.

**Dans la tâche :**

- Mise à jour automatique, son et compteur des nouvelles commandes sur toutes les pages de l'admin.
- Bouton d'ouverture et de fermeture des commandes.

**Hors de la tâche :**

- Notification sur mobile quand l'admin est fermé : la décision est un son dans l'admin pour la première version.
- Horaires d'ouverture et de fermeture automatiques : le bouton suffit tant qu'on n'a pas observé l'usage.
- L'ouverture des commandes en ligne elle-même : dans [T15](T15-launch.md).

## Pourquoi : pour quelle raison ?

**Le problème :** une nouvelle commande n'apparaît que si quelqu'un rafraîchit la page. Et rien ne permet d'arrêter les commandes.

**Pourquoi c'est un problème :** la viande n'attend pas, et le client attend un appel. Une commande que personne ne remarque est un client perdu. Si le magasin est fermé pour congés et les commandes ouvertes, les clients commanderont sans réponse.

## Étapes de travail

1. **Service et route :** `setOrdersOpen` dans `settings.service.ts`, et un petit résumé du nombre de nouvelles commandes et du dernier numéro sous `/api/admin/orders`.
2. **Hook :** `hooks/useNewOrders.ts` interroge toutes les 15 secondes et nettoie derrière lui.
3. **Alerte :** dans `AdminLayout` : son, compteur dans le menu et le titre de l'onglet, et bouton d'activation du son.
4. **Ouverture :** un bouton dans `SettingsPage` qui indique ce qui manque si les conditions ne sont pas réunies.
5. **Boutique :** le message de fermeture dans `StoreLayout` et la page de confirmation s'adaptent à l'état.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Comment apprendre qu'une commande est arrivée ? | Un son dans l'admin sur l'appareil du magasin | Son dans l'admin (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Une requête toutes les 15 secondes plutôt qu'un WebSocket :** un ou deux appareils seulement, et la reprise après coupure ou déploiement est plus simple.
- **Le son exige d'abord un clic :** le navigateur le bloque sinon. S'il ne fonctionne pas, une alerte claire apparaît en haut de la page.
- **L'écran reste allumé :** avec Wake Lock si le navigateur le permet. Un onglet masqué prend jusqu'à une minute de retard ; le magasin doit donc laisser l'admin visible, et c'est écrit à côté du bouton du son.
- **Le son se répète toutes les 30 secondes** tant qu'une commande `new` n'a pas été ouverte sur cet appareil.
- **Conditions d'ouverture :** frais de livraison, numéro du magasin, au moins une zone et un produit disponible. La suppression de la dernière zone alors que les commandes sont ouvertes est refusée.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [ ] Une nouvelle commande émet un son et augmente le compteur en moins de 20 secondes, quelle que soit la page de l'admin ouverte.
- [ ] Le son s'arrête quand la commande est ouverte ou annulée.
- [ ] Après un refresh, si le son exige un clic, une alerte visible l'indique.
- [ ] Coupure réseau puis retour : un message signale la coupure, et les commandes arrivées entre-temps sonnent au retour.
- [ ] L'expiration de la session renvoie à la connexion au lieu de rester silencieuse.
- [ ] L'ouverture sans frais, numéro, zones ou produits disponibles est refusée, avec un message indiquant ce qui manque.
- [ ] La fermeture apparaît dans la boutique et refuse `POST /api/orders` ; les anciennes commandes suivent leur cours.
- [ ] Un client sur la page de confirmation au moment de la fermeture voit un message compréhensible et garde son panier.
- [ ] Le client obtient 403 sur l'ouverture des commandes.
- [ ] Testé sur Chrome et Safari, tailles 360, 390, 768 et 1280.

Après le déploiement (Published) :

- [ ] L'admin en ligne interroge toutes les 15 secondes sans erreur, et le bouton de test du son est audible sur l'appareil du magasin.
- [ ] Les commandes sont toujours fermées sur la boutique en ligne.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
