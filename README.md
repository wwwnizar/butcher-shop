# Kilo et Quart

Boutique en ligne de viande, en France, pour des clients français. « Kilo et Quart » est le nom de la marque, `butcher-shop` celui du dossier du projet.

Les spécifications du produit et les décisions techniques sont dans [`docs`](docs/README.md).

## Structure

| Partie | Rôle | Technologie | Adresse en développement |
| --- | --- | --- | --- |
| `store` | La boutique que voit le client | React + Vite | http://localhost:5173 |
| `admin` | La gestion de la boutique : produits et catalogue | React + Vite | http://localhost:5174 |
| `server` | L'API utilisée par `store` et `admin` | Express | http://localhost:3000 |
| `db` | La base de données | PostgreSQL 19 | `localhost:5433` |

Tout le code est en TypeScript. Toute requête de `store` ou `admin` qui commence par `/api` est transmise au serveur, et seul le serveur parle à la base de données.

## Développement

```bash
docker compose -f docker-compose.dev.yml up
```

Toute modification du code est prise en compte immédiatement. Après l'ajout d'un nouveau package, redémarrez le service concerné :

```bash
docker compose -f docker-compose.dev.yml restart server
```

### Modifier le schéma de la base de données

En développement, le serveur applique les migrations existantes à chaque démarrage de son service. S'il n'y arrive pas, il écrit un `WARNING` dans les logs et continue. Pour créer une nouvelle migration, modifiez `server/src/data/contract.prisma`, puis, dans l'ordre :

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma contract emit
```

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma migration plan --name add_something
```

Relisez le SQL affiché, puis appliquez-le :

```bash
docker compose -f docker-compose.dev.yml exec server npx prisma db migrate
```

Tous les fichiers modifiés dans `server/migrations` et `server/src/data` sont commités dans git. Les règles sont dans [`docs/backend.md`](docs/backend.md).

### Compte administrateur

L'administrateur se connecte avec son e-mail et son mot de passe, et aucune page ne permet de créer un compte administrateur. La commande suivante le crée ; elle demande le mot de passe sans l'afficher :

```bash
docker compose -f docker-compose.dev.yml exec server node src/scripts/create-admin.ts --name "Nom" --email "name@example.com"
```

Si l'e-mail existe déjà, la même commande en fait un administrateur avec le nouveau mot de passe et ferme toutes ses sessions. C'est la solution si l'administrateur a oublié son mot de passe.

## Vérification du code

Dans chacun des trois dossiers :

```bash
npm run typecheck
npm run lint
npm run build
```

Les tests du serveur ont besoin de PostgreSQL ; ils s'exécutent donc dans l'environnement de développement. Ils créent une base temporaire puis la suppriment, sans toucher aux données de développement :

```bash
docker compose -f docker-compose.dev.yml exec server npm test
```

## Déploiement sur Hostinger

Chaque push sur `main` est déployé automatiquement sur le VPS par GitHub Actions (`.github/workflows/ci-cd.yml`) :

1. **Vérification :** `typecheck` et `lint` pour chaque partie, et les tests du serveur sur PostgreSQL.
2. **Essai :** construction des images et application des migrations sur une base vide, démarrage de tout le projet dans Docker, et contrôle que la boutique, l'API et la base de données fonctionnent.
3. **Déploiement :** publication des images sur GitHub Container Registry, mise à jour de la base de données, puis démarrage de la nouvelle version sur le VPS avec `deploy/deploy.sh`.
4. **Confirmation :** vérification du vrai site depuis l'extérieur après le déploiement.

Si une étape échoue, le déploiement s'arrête. Si la nouvelle version ne démarre pas sur le serveur, la précédente revient toute seule. Une pull request n'exécute que la vérification et l'essai. La seule modification de fichiers `.md` ne déclenche pas de déploiement.

Le rollback restaure le code, pas la base de données. Pour revenir sur un commit qui contient une migration, annulez seulement le code et laissez `server/migrations` et les fichiers `contract.*` tels quels, ou créez une nouvelle migration. S'ils sont supprimés, le déploiement s'arrête car la base est plus récente que le code. Si la mise à jour de la base échoue, elle ne laisse aucune modification ; les détails sont dans `/docker/butcher-shop/migrate.log` sur le serveur.

### Sur le serveur

Tout se trouve dans `/docker/butcher-shop`. Caddy est le seul exposé sur Internet (80 et 443) ; il obtient et renouvelle les certificats HTTPS tout seul.

Le mot de passe de la base de données a été généré sur le serveur au premier déploiement et n'existe que dans le `.env` qui s'y trouve.

Le compte administrateur se crée avec la commande suivante, qui nécessite un terminal pour demander le mot de passe :

```bash
ssh -t -i ~/.ssh/butcher_shop_deploy root@VPS_HOST 'cd /docker/butcher-shop && docker compose exec server node dist/scripts/create-admin.js --name "Nom" --email "name@example.com"'
```

Les logs de l'application sont dans Docker Manager sur hPanel, ou :

```bash
ssh -i ~/.ssh/butcher_shop_deploy root@VPS_HOST "cd /docker/butcher-shop && docker compose logs --tail 100"
```

### Réglages GitHub

Dans un environment nommé `production` :

| Nom | Type | Valeur |
| --- | --- | --- |
| `VPS_SSH_KEY` | secret | La clé avec laquelle GitHub se connecte au serveur |
| `VPS_HOST` | variable | L'adresse du serveur |
| `VPS_KNOWN_HOSTS` | variable | L'empreinte du serveur, résultat de `ssh-keyscan` |
| `STORE_DOMAIN` | variable | Le domaine de la boutique |
| `ADMIN_DOMAIN` | variable | Le domaine de l'admin |

### Changer de domaine

1. Pointez le nouveau domaine vers le VPS avec un enregistrement A.
2. Modifiez `STORE_DOMAIN` et `ADMIN_DOMAIN` dans GitHub.
3. Lancez le workflow depuis l'onglet Actions.

Avant le lancement réel, il faut une vraie connexion pour l'admin et la protection de son API : le mot de passe actuel ne porte que sur la page admin, et `/api` est ouvert depuis la boutique.
