# T16 : Version de démonstration

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend / Store / Admin / Infra |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [Comptes de démonstration](../auth.md#comptes-de-démonstration) |
| **Dépend de** | [T12](T12-admin-orders.md) |

## Quoi : qu'est-ce qu'on construit ?

Le site en ligne est une version de démonstration : quiconque l'ouvre trouve des produits prêts, un compte administrateur et un compte client écrits sur la page de connexion, et peut faire tout le parcours.

**Dans la tâche :**

- Un compte administrateur et un compte client, avec leurs identifiants affichés sur la page de connexion et un bouton de connexion.
- Catalogue, stock, zones et frais de livraison, créés s'ils n'existent pas.
- Un avertissement dans la boutique indiquant que le site est une démonstration.
- Un seul interrupteur qui ferme tout cela.

**Hors de la tâche :**

- L'effacement de ce que saisissent les visiteurs. L'administrateur peut tout corriger depuis les écrans.

## Pourquoi : pour quelle raison ?

**Le problème :** le site doit être montré dans une vidéo, et sans données ni comptes il n'y a rien à montrer.

**Pourquoi c'est un problème :** le spectateur ne pourrait pas essayer lui-même, et le propriétaire du projet perdrait du temps à préparer des données avant chaque enregistrement.

## Étapes de travail

1. **Comptes et données :** `demo.service.ts` s'exécute au démarrage du serveur.
2. **Affichage :** `GET /api/demo-accounts`, utilisé par les deux pages de connexion.
3. **Déploiement :** `DEMO_ACCOUNTS` dans `docker-compose.yml`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Les identifiants sont-ils visibles par tous ? | Oui, tant qu'il n'y a pas de vrais clients | Oui, pour l'administrateur et le client |
| Les commandes sont-elles ouvertes en ligne ? | Oui, pour que le parcours aille au bout | Oui, c'est un site de démonstration |

## Décisions techniques

- **La fermeture ferme aussi les comptes :** quand `DEMO_ACCOUNTS` vaut `false`, le serveur change les mots de passe, ferme les sessions et retire le droit administrateur, car ces identifiants sont connus de tous.
- **Les données sont semées une seule fois :** le catalogue n'est créé que s'il n'y a aucun produit, les modifications du propriétaire du projet ne sont donc pas perdues à chaque déploiement.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Un serveur sur une base vide démarre avec les deux comptes, les produits et les commandes ouvertes. Le redémarrer ne duplique rien.
- [x] Le bouton de connexion de démonstration fonctionne dans l'admin et la boutique, et le compte client n'entre pas dans l'admin.
- [x] Avec `DEMO_ACCOUNTS=false`, les identifiants ne s'affichent pas, et les deux comptes et les anciennes sessions sont fermés.
- [x] La boutique indique sur chaque page que c'est un site de démonstration.

Après le déploiement (Published) :

- [ ] Le propriétaire du projet s'est connecté avec les deux comptes en ligne et a fait tout le parcours.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Le propriétaire du projet a demandé une version de démonstration avec des identifiants visibles |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
