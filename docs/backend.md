# Règles backend

Le serveur est divisé en 4 couches, chacune avec son dossier dans `server/src` et une seule responsabilité.

```mermaid
flowchart TD
  routes["routes<br/>HTTP"] --> services["services<br/>règles métier"]
  services --> repositories["repositories<br/>accès aux données"]
  repositories --> data["data<br/>Prisma"]
  data --> db[("PostgreSQL")]
```

| Couche | Rôle | Interdit |
| --- | --- | --- |
| `routes/` | Le path, la vérification de la forme de la requête, les droits et le code de réponse | Les règles métier ou tout accès aux données |
| `services/` | Les règles de `product.md` et `auth.md`, et les limites des transactions | `req` et `res`, ou tout import de Prisma |
| `repositories/` | Lire et écrire les données, avec des noms clairs comme `deductStock` | Les décisions métier |
| `data/` | Le schema et le client Prisma | Toute logique |

```
server/
  migrations/          les migrations générées par Prisma
  prisma.config.ts
  src/
    index.ts           démarrage et arrêt du serveur
    app.ts             assemblage des routes et des middlewares
    routes/            products.routes.ts
    services/          products.service.ts
    repositories/      products.repository.ts, transaction.ts
    data/              contract.prisma, les fichiers qui en sont générés, db.ts
    middleware/        connexion, droits et erreurs
    errors.ts          erreurs métier avec leurs codes
```

Chaque domaine a un fichier du même nom dans chaque couche qui en a besoin : `products` (avec les catégories et les variantes), `stock`, `orders`, `settings`, `auth`, `stats` et `health`. Les commandes lancées à la main sur le serveur sont dans `src/scripts/` et appellent les services comme le font les routes.

## Règles

1. **Une seule direction, vers le bas :** chaque couche importe celle juste en dessous, sans en sauter. Même l'opération la plus simple passe par le service.
2. **C'est le service qui décide des transactions :** il appelle `runInTransaction` de `repositories/transaction.ts` et passe la transaction aux repositories.
3. **La forme de la requête n'est pas la règle métier :** la route vérifie avec Zod que le poids est un entier ; le service vérifie qu'il est d'au moins 250 grammes.
4. **Erreurs :** le service lève une erreur avec un code comme `OUT_OF_STOCK`, et le middleware la convertit en réponse HTTP. Le détail des erreurs inattendues va uniquement dans les logs, sans données sensibles.
5. **Mises à jour concurrentes conditionnelles :** la déduction de stock et le changement de statut placent la condition dans la mise à jour elle-même et vérifient le nombre de lignes modifiées. Il est interdit de lire la valeur puis de l'écrire.
6. **Contraintes dans le schema :** `@unique`, `@@check` et les foreign keys sont la dernière ligne de défense ; c'est le service qui fournit un message clair.
7. **SQL direct :** uniquement dans les repositories, quand Prisma ne peut pas exprimer la requête (certaines statistiques), et toujours avec des paramètres.

## Migrations

1. Modifiez `contract.prisma`.
2. Générez les fichiers du contract, puis la migration avec un nom clair.
3. Relisez le SQL avant de l'appliquer. Prisma exécute les commandes qui suppriment des données sans demander.
4. Tous les fichiers générés sont commités dans git, y compris `migrations/app/refs/db.json` : c'est grâce à lui que Prisma sait sur quoi la nouvelle migration s'appuie. En cas d'avertissement `MIGRATION.PLAN_ORIGIN_FORKS`, supprimez la migration tout juste générée, lancez `npx prisma db migrate`, puis générez-la de nouveau.
5. Une migration déjà déployée ne se modifie pas. La correction va dans une nouvelle migration.
6. L'ancienne version du code doit continuer à fonctionner après la migration : on ajoute dans un déploiement, et on retire l'ancien dans un déploiement ultérieur à un déploiement réussi.
7. Une migration qui attend une table occupée plus de 10 secondes s'arrête et échoue, pour ne pas bloquer le site derrière elle. Relancez le déploiement à un moment plus calme.

## Tests

- `npm test` avec `node:test`, sur un vrai PostgreSQL et une base temporaire.
- Les services sont les plus importants : chaque règle métier a un test de succès et un test de refus.
- Tout endpoint protégé a un test 401 et un test 403.
