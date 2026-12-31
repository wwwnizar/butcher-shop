# T01 : Socle serveur avec Prisma et tables du catalogue

| | |
| --- | --- |
| **Statut** | Published |
| **Partie** | Backend + Infra |
| **Branche** | `t01-database-catalog` |
| **Spécifications** | [backend.md](../backend.md), [database.md](../database.md) et [architecture.md](../architecture.md) (décisions 5, 6 et 7) |
| **Dépend de** | Rien |

## Quoi : qu'est-ce qu'on construit ?

Le serveur est divisé en 4 couches et parle à PostgreSQL via Prisma, et chaque déploiement met la base à jour tout seul. Les premières tables en production sont celles du catalogue.

**Dans la tâche :**

- Configuration de Prisma 8 et structure en couches dans `server/src`.
- Tables `categories`, `variants` et `products` avec leurs contraintes.
- Étape de migrations dans le déploiement, sans casser le rollback.
- Tests sur un vrai PostgreSQL, en local et dans GitHub Actions.

**Hors de la tâche :**

- Les autres tables : chacune est créée avec sa fonctionnalité, car les questions ouvertes sur la connexion et les commandes peuvent changer leur forme.
- L'API du catalogue, les écrans et les données : ils ont besoin de ce socle d'abord.

## Pourquoi : pour quelle raison ?

**Le problème :** la base de données tourne en production mais elle est vide, et rien ne permet de changer son schéma avec le déploiement. Le serveur se résume à deux fichiers sans structure.

**Pourquoi c'est un problème :** chaque fonctionnalité à venir, de l'affichage de la viande aux commandes, a besoin de tables. Sans migrations, on modifierait la base à la main sur le serveur : elle divergerait du code et des données pourraient être perdues. Sans couches dès le départ, les règles métier se disperseraient et seraient difficiles à relire ou tester.

## Étapes de travail

1. **Prisma :** installer Prisma 8 en version figée, `prisma.config.ts`, et utiliser `DATABASE_URL` à la place des variables `PG*` dans les fichiers compose et `.env.example`.
2. **Couche data :** les trois tables et leurs contraintes dans `src/data/contract.prisma`, et le client dans `src/data/db.ts` à la place de `src/db.ts`.
3. **Première migration :** la générer sous le nom `catalog` et comparer le SQL à l'[ERD](../database.md).
4. **Couches :** faire de `/api/health` le premier exemple passant par `routes`, `services` puis `repositories`, avec la même réponse qu'aujourd'hui. `index.ts` ferme proprement le serveur et la connexion à la base sur `SIGTERM`.
5. **L'image `migrate` :** un nouveau target dans `server/Dockerfile` contenant les outils Prisma, et un service dans `docker-compose.yml` qui ne tourne que sur demande. L'image du serveur reste sans eux. Dans `docker-compose.build.yml`, chaque service a un `target` explicite, et `migrate` porte le même `label` pour que les anciennes versions soient supprimées.
6. **Déploiement :** `deploy.sh` lance `migrate` avant la nouvelle version. En cas d'échec, il restaure les anciens `.env` et `docker-compose.yml` avant de s'arrêter, pour que le déploiement suivant ne prenne pas la version ratée pour la « précédente ». Le rollback ne lance pas de migrations.
7. **Développement :** `docker-compose.dev.yml` applique les migrations avant de démarrer le serveur.
8. **Tests :** `npm test` avec `node:test` sur une base temporaire.
9. **GitHub Actions :** un job de tests avec PostgreSQL 19, et la construction et publication de l'image `migrate`. Les commandes habituelles ignorent ce service, il faut donc le nommer. L'essai des images lance les migrations et vérifie que les tables existent, car `/api/health` réussit même sur une base vide. Le déploiement ne commence que si tout réussit.
10. **Documentation :** les commandes de test et de migration dans le README du projet.

## Questions ouvertes : questions métier

Aucune. La forme du catalogue est fixée : catégorie + variante = produit, avec son prix et son stock.

## Décisions techniques

- **Les migrations dans une image séparée :** les outils Prisma pèsent environ 400 Mo et ne sont pas nécessaires dans le serveur.
- **`/api/health` garde la même réponse :** le health check et `smoke-test.sh` en dépendent.
- **Essai du déploiement avant le merge :** `deploy.sh` tire les images d'un registry ; on l'essaie en local avec un registry temporaire, dans un dossier et sous un nom de projet Docker séparés.
- **Tests sur une base temporaire :** les données de développement ne sont pas effacées.
- **Les migrations s'exécutent avant le remplacement des fichiers de la version en service :** `.env.rollback` et `docker-compose.rollback.yml` contiennent la dernière version qui a réellement fonctionné et sont supprimés après la réussite de la nouvelle. Un déploiement interrompu ne fait donc pas revenir le rollback à une version qui n'a jamais tourné.
- **Deux déploiements ne tournent pas en même temps :** `deploy.sh` prend un verrou avec `flock`.
- **GitHub Actions met à jour une base de la version déployée vers la nouvelle :** une base vide ne révèle pas que les migrations ont divergé et ne s'appliqueront pas sur celle de production.
- **L'image `migrate` est supprimée du serveur après chaque exécution :** elle est volumineuse et ne sert qu'une fois par déploiement.
- **`index.ts` importe `data/db.ts` directement :** uniquement pour fermer la connexion sur `SIGTERM`. C'est le démarrage et l'arrêt, pas une des quatre couches, et il ne fait aucune requête.
- **La sortie des migrations va seulement dans `migrate.log` sur le serveur :** les logs de GitHub Actions sont publics.
- **GitHub Actions lance `prisma db verify` après les migrations :** il échoue si les tables ne correspondent pas à ce qu'attend le code, ce qui est plus précis qu'un simple test d'existence.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Sur une base vide, les migrations créent les trois tables et le serveur répond `ok`.
- [x] Relancer les migrations ne change rien et les données restent intactes.
- [x] Une migration erronée arrête le déploiement, ne laisse aucune modification dans la base, et l'ancienne version continue de fonctionner.
- [x] Revenir à une version plus ancienne du code sur une base plus récente laisse `/api/health` répondre `ok`.
- [x] « Angus haché », « Angus steak » et « Wagyu haché » s'ajoutent, et un second « Angus haché » est refusé.
- [x] Un nom de catégorie ou de variante en double est refusé.
- [x] Un stock inférieur à zéro, ou un prix nul ou négatif, est refusé.
- [x] La suppression d'une catégorie ou d'une variante liée à des produits est refusée.
- [x] Aucun import de Prisma hors de `data` et `repositories`, et aucune couche n'en saute une autre.
- [x] Les images finales sont testées, pas seulement la version de développement.

Après le déploiement (Published) :

- [x] Le workflow a réussi et `/api/health` répond `ok` sur le site en ligne.
- [x] Les trois tables existent dans la base de production.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé, en attente de validation |
| 2026-12-29 | To Do | Plan modifié : Prisma 8 à la place du SQL direct, structure en couches, et les migrations en étape séparée du déploiement |
| 2026-12-29 | In Progress | Implémentation commencée sur `t01-database-catalog` |
| 2026-12-29 | Implemented | Prisma 8, les trois tables et les couches, les migrations dans le déploiement, le développement et GitHub Actions. Réussis : `typecheck`, `lint`, `build` et 8 tests, et un essai de déploiement local couvrant le déploiement par-dessus la version en ligne, le redéploiement, une migration ratée et une version cassée revenue à la précédente. Le workflow lui-même n'a pas encore tourné sur GitHub |
| 2026-12-29 | Verified | Tous les critères « avant le déploiement » testés sur les images finales avec le vrai `deploy.sh` sous Linux, et par-dessus la version actuellement déployée. Casser chaque règle de la base fait échouer son test. Deux revues par un relecteur indépendant, 10 problèmes corrigés, principalement : des migrations qui divergent et n'apparaissent qu'en production, et un rollback vers une version jamais lancée après un déploiement interrompu. Le workflow n'a pas encore tourné sur GitHub |
| 2026-12-29 | Published | Mergé dans `b298b8b`. La première tentative de déploiement s'est arrêtée avant le serveur, GHCR ayant refusé le premier envoi de la nouvelle image ; la relance du même job a réussi. Vérifié avec `smoke-test.sh` et `/api/health` en ligne, et en lisant les trois tables et leurs contraintes dans la base de production |
