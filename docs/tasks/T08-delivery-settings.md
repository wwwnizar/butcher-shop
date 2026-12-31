# T08 : Réglages de livraison

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin + Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (livraison), [database.md](../database.md) (`store_settings` et `delivery_areas`) |
| **Dépend de** | [T06](T06-store-catalog.md) |

## Quoi : qu'est-ce qu'on construit ?

Le boucher définit les zones de livraison, les frais et le numéro du magasin depuis l'admin, et le client les voit dans la boutique.

**Dans la tâche :**

- Tables `store_settings` et `delivery_areas`.
- Page des réglages dans l'admin.
- Affichage des zones, des frais et du numéro dans la boutique, et du fait que les commandes sont encore fermées.

**Hors de la tâche :**

- Le bouton d'ouverture et de fermeture des commandes : dans [T13](T13-order-alerts.md). S'il arrivait avant, de vraies commandes pourraient arriver sans que personne les voie.
- Des frais différents par zone : la décision est un tarif unique.

## Pourquoi : pour quelle raison ?

**Le problème :** les spécifications prévoyaient une livraison sans frais et partout, la décision est devenue des frais fixes et des zones définies. Et rien ne permet de les saisir.

**Pourquoi c'est un problème :** le client doit connaître le coût et savoir que nous livrons chez lui avant de commander. Si ces valeurs sont dans le code, changer les frais ou ajouter une zone demande un déploiement.

## Étapes de travail

1. **Couche data :** les deux tables dans `contract.prisma`, et une migration `store_settings` qui crée la ligne de réglages, commandes fermées.
2. **Repository et service :** `settings.repository.ts` et `settings.service.ts`.
3. **Routes :** `/api/admin/settings`, `/api/admin/delivery-areas` et `GET /api/store-info` pour tous.
4. **Admin :** `SettingsPage` avec `components/settings`.
5. **Boutique :** numéro, zones et frais dans le footer, et un bandeau « La commande en ligne n'a pas encore commencé » dans `StoreLayout`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Combien coûte la livraison ? | Sans frais | Frais fixes pour toutes les commandes (2026-12-29) |
| Où livrez-vous ? | Des zones définies parmi lesquelles le client choisit | Zones définies (2026-12-29) |

Aucune question en attente. Les valeurs elles-mêmes sont saisies par le propriétaire du projet depuis l'admin.

## Décisions techniques

- **Une seule ligne dans `store_settings`,** avec un `CHECK` sur l'id. Plus clair qu'une table clé/valeur, et chaque valeur a son type.
- **La zone se supprime normalement :** la commande garde une copie de son nom et des frais, aucune ancienne commande n'est affectée.
- **Les frais restent vides tant qu'ils ne sont pas saisis :** zéro signifie livraison gratuite par décision, vide signifie pas encore défini.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Des frais de 5 € sont stockés à 500 centimes et s'affichent dans la boutique. Zéro est accepté, un montant négatif refusé.
- [x] L'ajout et la suppression d'une zone apparaissent dans la boutique, et un nom en double est refusé.
- [x] Le numéro du magasin accepte un numéro français à 10 chiffres, mobile ou fixe, et un appui dessus dans la boutique lance l'appel.
- [x] `GET /api/store-info` fonctionne pour le visiteur et ne contient que les frais, les zones, le numéro et l'état des commandes.
- [x] Tout `/api/admin/settings` et `/delivery-areas` répond 401 au visiteur et 403 au client.
- [x] Sans frais, numéro ni zones, la boutique s'affiche correctement, sans « null » ni zéro erroné.
- [x] La boutique indique que les commandes n'ont pas encore commencé.
- [x] Tailles 360, 390, 768 et 1280, états de chargement et d'erreur.

Après le déploiement (Published) :

- [ ] Le propriétaire du projet a saisi les vrais frais, numéro et zones, et ils apparaissent sur la boutique en ligne.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
