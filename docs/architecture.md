# Architecture

## Vue d'ensemble

```mermaid
flowchart LR
  customer([Client]) --> proxy
  owner([Administrateur]) --> proxy
  proxy["proxy<br/>Caddy + HTTPS"] --> store["store<br/>React"]
  proxy --> admin["admin<br/>React"]
  store -- "/api" --> server["server<br/>Express<br/>règles métier"]
  admin -- "/api" --> server
  server --> db[("db<br/>PostgreSQL")]
```

| Partie | Responsable de | N'est pas responsable de |
| --- | --- | --- |
| `store` | Afficher au client le catalogue, le panier et les commandes | Calculer le prix final ou vérifier le stock |
| `admin` | Les écrans de gestion et les statistiques | Décider qui a le droit de faire quoi |
| `server` | Toutes les règles métier, la connexion et les droits | La présentation |
| `db` | Conserver les données et les protéger par des contraintes | Les décisions métier |

## Décisions

### 1. Deux applications séparées et un seul serveur

La boutique et l'admin sont chacune une application React avec son propre domaine, et les deux parlent à la même API. Leurs publics et leurs écrans diffèrent, mais les données et les règles sont les mêmes.

### 2. Les règles métier uniquement sur le serveur

Tout code dans le navigateur peut être modifié ; le serveur revérifie donc lui-même chaque requête : prix, poids, stock et droits. L'interface peut répéter un contrôle pour le confort de l'utilisateur, mais cela ne remplace pas celui du serveur.

### 3. Seul le serveur parle à la base de données

La boutique et l'admin n'y ont aucun accès direct.

### 4. TypeScript partout

Le serveur est en Express sur Node 24, les interfaces en React avec Vite.

### 5. Prisma ORM 8

Nous utilisons Prisma plutôt que du SQL écrit à la main, pour que les types soient vérifiés et que la gestion des migrations reste simple quand le projet grandit.

- **Pourquoi la 8 et pas la 7 ?** La 8 est la version actuelle, et les contraintes `CHECK` s'y écrivent dans le schema. Commencer avec la 7 obligerait à réécrire la couche de données plus tard, car son API est différente.
- **Le prix à payer :** sa première version est sortie le 22 décembre 2026, et ses commandes et noms de méthodes diffèrent de Prisma 7. Tout code s'écrit donc à partir de [la documentation de la 8](https://www.prisma.io/docs/orm), et la version est figée dans `package.json`. La présence de Prisma dans deux couches seulement limite l'impact d'un changement.
- Testé sur PostgreSQL 19 avec la configuration TypeScript du projet : les tables et contraintes ont été créées, et de deux commandes simultanées sur le dernier kilo, une seule a réussi.

### 6. Le serveur a 4 couches

`routes`, puis `services`, puis `repositories`, puis `data`, chaque couche ayant son dossier et une seule responsabilité. Détails et règles dans [backend.md](backend.md).

### 7. Les migrations sont une étape à part du déploiement

`deploy.sh` exécute les migrations une seule fois avant de démarrer la nouvelle version, depuis une image séparée nommée `migrate`. En cas d'échec, tout ce qu'elles ont fait est annulé et l'ancienne version continue.

**Le serveur lui-même n'exécute pas de migrations au démarrage.** Nous l'avons essayé : la commande de migration de l'ancienne version échoue si la base est plus récente qu'elle, ce qui aurait cassé le rollback automatique. L'ancien serveur, lui, fonctionne sur la base plus récente et écrit seulement un avertissement. De plus, les outils Prisma pèsent environ 400 Mo et sont inutiles dans le serveur.

Le rollback restaure le code, pas la base de données : toute migration doit donc laisser l'ancienne version du code capable de fonctionner.

### 8. Docker sur un seul VPS chez Hostinger

Seul Caddy est exposé sur Internet. Chaque push sur `main` est vérifié, essayé et déployé automatiquement. Étapes et commandes dans le [README du projet](../README.md#déploiement-sur-hostinger).

### 9. Interfaces : containers et components avec React Router

Chaque route a un grand container qui récupère les données et détient le state, avec en dessous de petits components réutilisables. Détails et règles dans [frontend.md](frontend.md).

### 10. Les images des produits sur le serveur

L'administrateur envoie l'image à l'API, le fichier est enregistré dans un volume Docker, et `products.image_url` contient son chemin. C'est suffisant pour un seul VPS, sans service supplémentaire. Avec plusieurs serveurs, nous les déplacerions vers un object storage.

### 11. Sauvegarde hebdomadaire

Nous comptons sur la sauvegarde hebdomadaire de Hostinger, qui couvre tout le serveur. Si le serveur est perdu, jusqu'à 7 jours de données peuvent disparaître. La sauvegarde quotidienne est reportée sur décision du propriétaire du projet (2026-12-29).

## L'API

Le droit d'accès est déterminé par le début du path : toute nouvelle route sous `/api/admin` est donc protégée automatiquement.

| Path | Qui | Rôle |
| --- | --- | --- |
| `GET /api/health` | Tout le monde | Existe déjà, utilisé par Docker |
| `GET /api/categories`, `/variants` et `/products` | Tout le monde | Le catalogue visible dans la boutique |
| `/api/auth/*` | Tout le monde | Détails dans [auth.md](auth.md) |
| `GET /api/images/:file` | Tout le monde | Images des produits |
| `GET /api/store-info` | Tout le monde | Frais de livraison, zones, numéro du magasin et ouverture des commandes |
| `/api/orders` | Toute personne connectée | Passe une commande, consulte et annule ses propres commandes |
| `/api/admin/categories`, `/variants` et `/products` | `admin` | Gestion du catalogue |
| `/api/admin/stock-movements` | `admin` | Enregistrement et consultation des mouvements de stock |
| `/api/admin/orders` | `admin` | Toutes les commandes, saisie du poids réel et changement de statut |
| `/api/admin/settings` et `/delivery-areas` | `admin` | Réglages de livraison, ouverture et fermeture des commandes |
| `/api/admin/stats` | `admin` | Statistiques |

Les erreurs ont toutes la même forme : `{ "error": { "code": "OUT_OF_STOCK", "message": "..." } }`. L'interface s'appuie sur `code`, et `message` est en français, prêt à afficher.

## Critères d'acceptation

- [ ] Chaque règle de `product.md` s'applique même si la requête est envoyée directement à l'API sans passer par l'interface.
- [x] Tout path sous `/api/admin` refuse le client et le visiteur, depuis le domaine de la boutique comme depuis celui de l'admin.
- [ ] Le déploiement d'une version sur une base vide crée toutes les tables.
- [x] Un redéploiement sans changement de schema n'exécute aucune migration.
- [x] Revenir à la version précédente après une nouvelle migration laisse le site fonctionnel.
- [ ] Aucune couche n'importe une couche supérieure ni ne saute celle du dessous.
