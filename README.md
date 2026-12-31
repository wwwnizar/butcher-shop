# كيلو وربع (Kilo w Robaa)

Projet de boucherie en ligne. **كيلو وربع** (« un kilo et quart ») est le nom de la marque.

## Objectif

Vendre de la viande, dans toutes ses variétés.

## Structure du projet

| Dossier | Rôle | Technologie | Port |
|---|---|---|---|
| `store/` | Boutique destinée aux clients : affichage des produits et du catalogue | React + Vite | 5173 |
| `admin/` | Gestion de la boutique : produits, catalogue et contenu affiché | React + Vite | 5174 |
| `server/` | Backend et endpoints utilisés par `store` et `admin` | Express | 3000 |
| service `db` | Base de données | PostgreSQL 19 | 5432 |

## État actuel

Les trois projets sont des squelettes vides. Les détails métier et les fonctionnalités restent à définir.

## Démarrage

### Avec Docker Compose

Développement, à la racine :

```
docker compose -f compose.dev.yaml up --build
```

Production, sur un VPS Hostinger avec Docker (après avoir copié ou cloné le projet), avec [docker-compose.yml](docker-compose.yml). Copier d'abord `.env.example` en `.env` et définir `POSTGRES_PASSWORD` :

```
docker compose up -d --build
```

La boutique répond sur le port 8080 (variable `STORE_PORT`). L'admin n'écoute que sur `127.0.0.1:8081` : on y accède par un tunnel SSH (`ssh -L 8081:127.0.0.1:8081 utilisateur@vps`). Le serveur n'est pas exposé : les deux applications l'appellent via `/api`.

En développement, le build utilise le fichier `.npmrc` de votre profil Windows (ou celui indiqué par la variable `NPMRC_PATH`) : son jeton doit être valide. Après une modification de `server/src`, `docker compose restart server` peut être nécessaire sous Windows.

### Sans Docker

Dans chacun des trois dossiers :

```
npm install
npm run dev
```

Le registre npm configuré sur le poste peut demander de renouveler le jeton d'accès avant l'installation.
