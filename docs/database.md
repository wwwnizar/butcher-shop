# Base de données

## Décision : PostgreSQL

Nous utilisons PostgreSQL 19, qui fonctionne déjà dans la configuration Docker.

- **Les données sont liées :** un client a des commandes, une commande contient des lignes, et un produit associe une catégorie à une variante.
- **La commande et le stock doivent réussir ou échouer ensemble :** les transactions garantissent qu'il n'y a pas de commande sans déduction, ni de déduction sans commande.
- **La base protège elle-même les données :** par exemple, un `CHECK` empêche le stock de passer sous zéro même en cas d'erreur dans le code.
- **Les statistiques** s'obtiennent par des requêtes sur les mêmes données.

L'accès à la base passe par Prisma ORM, pour les raisons données dans [architecture.md](architecture.md). Le schema réel est dans `server/src/data/contract.prisma`, qui contient les tables implémentées à ce jour ; ce fichier-ci explique les décisions.

## Domaines

| Domaine | Tables |
| --- | --- |
| Utilisateurs et connexion | `users`, `sessions` |
| Catalogue | `categories`, `variants`, `products` |
| Stock | `stock_movements`, avec le solde actuel dans `products.stock_grams` |
| Commandes | `orders`, `order_items` |
| Réglages | `store_settings`, `delivery_areas` |

Les statistiques n'ont pas de tables ; elles sont calculées à partir des commandes et du stock.

## ERD

`categories` et `variants` sont deux listes indépendantes ; chaque ligne de `products` est une combinaison des deux, comme « Angus haché », avec son prix et son stock.

```mermaid
erDiagram
  users ||--o{ sessions : "logs in"
  users ||--o{ orders : places
  users ||--o{ stock_movements : records
  categories ||--o{ products : "combined in"
  variants ||--o{ products : "combined in"
  products ||--o{ order_items : "ordered in"
  products ||--o{ stock_movements : "stock changes"
  orders ||--|{ order_items : contains
  orders |o--o{ stock_movements : causes

  users {
    integer id PK
    text name
    text email UK
    text phone "nullable, customers only"
    text password_hash
    text role "customer | admin"
    timestamptz created_at
  }

  sessions {
    text token_hash PK
    integer user_id FK
    timestamptz expires_at
    timestamptz created_at
  }

  categories {
    integer id PK
    text name UK
    integer sort_order
  }

  variants {
    integer id PK
    text name UK
    integer sort_order
  }

  products {
    integer id PK
    integer category_id FK "UK with variant_id"
    integer variant_id FK "UK with category_id"
    text description "nullable"
    text image_url "nullable"
    integer price_per_kg_piasters
    integer stock_grams
    boolean is_active
    timestamptz created_at
  }

  orders {
    integer id PK
    integer user_id FK
    uuid request_id UK
    text status
    text contact_phone
    text delivery_area_name
    text delivery_address
    text notes "nullable"
    integer delivery_fee_piasters
    integer total_piasters
    timestamptz created_at
  }

  order_items {
    integer id PK
    integer order_id FK
    integer product_id FK
    text category_name
    text variant_name
    integer price_per_kg_piasters
    integer ordered_weight_grams
    integer actual_weight_grams "nullable"
    integer line_total_piasters
  }

  stock_movements {
    integer id PK
    integer product_id FK
    integer user_id FK
    integer order_id FK "nullable"
    integer change_grams
    text reason
    timestamptz created_at
  }

  store_settings {
    integer id PK "always 1"
    integer delivery_fee_piasters "nullable until set"
    text contact_phone "nullable until set"
    boolean orders_open
  }

  delivery_areas {
    integer id PK
    text name UK
  }
```

## Décisions de conception

1. **Poids en grammes et argent en centimes, en entiers :** un kilo et quart = `1250`, et 16 € = `1600`. Cela évite les erreurs de décimales ; la conversion en kilos et en euros se fait à l'affichage. Les colonnes d'argent s'appellent encore `*_piasters` (nom hérité) : elles contiennent des centimes d'euro et seront renommées plus tard.
2. **Les noms et prix sont volontairement copiés dans `order_items` :** c'est une photo au moment de la commande, pour qu'une ancienne commande ne change pas quand le catalogue change.
3. **Solde et mouvements ensemble :** `stock_grams` pour une lecture rapide, `stock_movements` pour l'historique. Les deux sont écrits dans la même transaction, et la somme des mouvements doit égaler le solde.
4. **Déduction conditionnelle :** la mise à jour n'a lieu que si `stock_grams >= poids demandé`, de sorte que deux commandes simultanées ne vendent pas la même quantité.
5. **Deux poids dans `order_items` :** `ordered_weight_grams` ne change jamais, et `actual_weight_grams` reste vide jusqu'à la découpe. `line_total_piasters` et `orders.total_piasters` sont d'abord calculés sur le poids demandé, puis mis à jour avec le poids réel saisi. `orders.total_piasters` inclut aussi les frais de livraison. Le total devient définitif quand toutes les lignes sont pesées.
6. **Le serveur ne stocke qu'un hash** pour le mot de passe et le token de session. Détails dans [auth.md](auth.md).
7. **La zone, les frais et le numéro de contact sont copiés sur la commande :** il n'y a donc pas de foreign key vers `delivery_areas`, et une zone se supprime sans affecter les anciennes commandes.
8. **Un `request_id` par tentative de commande :** si le client envoie deux fois la même requête à cause du réseau, la base empêche une seconde commande.

## Contraintes

| Table | Contrainte |
| --- | --- |
| `users` | `role` parmi `customer`, `admin` |
| `categories` et `variants` | Nom unique |
| `products` | Couple `category_id` / `variant_id` unique, `stock_grams >= 0`, `price_per_kg_piasters > 0` |
| `orders` | `status` parmi `new`, `preparing`, `out_for_delivery`, `delivered`, `cancelled` |
| `orders` | `request_id` unique, `delivery_fee_piasters >= 0` |
| `store_settings` | Une seule ligne ; les frais sont vides, nuls ou positifs |
| `delivery_areas` | Nom unique |
| `order_items` | `ordered_weight_grams > 0`, `actual_weight_grams` vide ou supérieur à zéro |
| `stock_movements` | `change_grams` différent de zéro, `reason` parmi `restock`, `waste`, `correction`, `sale`, `weight_adjustment`, `order_cancelled` |
| Foreign keys | Suppression interdite s'il existe des données liées, sauf `sessions`, supprimées avec l'utilisateur |

La limite de 250 grammes n'est pas ici : c'est une règle métier qui peut changer, elle est donc dans le serveur.

## Critères d'acceptation

- [ ] Les migrations créent toutes les tables et contraintes ci-dessus sur une base vide.
- [x] Une tentative de faire passer le stock sous zéro en SQL direct est refusée.
- [ ] La somme des `change_grams` de chaque produit égale `stock_grams` après entrée, vente, écart de poids et annulation.
- [x] La suppression d'une catégorie ou d'une variante liée à des produits est refusée.
- [x] Ajouter deux fois la même catégorie avec la même variante est refusé.
