# T03 : Gestion du catalogue

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin |
| **Branche** | `t03-admin-catalog` |
| **Spécifications** | [product.md](../product.md) (catalogue), [auth.md](../auth.md), [architecture.md](../architecture.md) (API) |
| **Dépend de** | [T02](T02-admin-login.md) en service en ligne |

## Quoi : qu'est-ce qu'on construit ?

Le boucher ajoute les catégories et les variantes, en fait des produits avec leur prix, et masque les produits qu'il veut.

**Dans la tâche :**

- Retirer le mot de passe Caddy de la page admin, pour n'avoir qu'un seul mot de passe.
- Ajouter, modifier et supprimer les catégories et les variantes.
- Ajouter des produits, modifier le prix et la description, masquer et réafficher.

**Hors de la tâche :**

- Le stock : un nouveau produit démarre à zéro ; les entrées sont dans [T04](T04-stock.md), pour que chaque quantité ait un mouvement enregistré.
- Les images : dans [T05](T05-product-images.md).

## Pourquoi : pour quelle raison ?

**Le problème :** le catalogue est vide, et le seul moyen d'ajouter un produit est du SQL sur le serveur.

**Pourquoi c'est un problème :** sans produits, le client n'a rien à acheter. Les prix de la viande changent souvent ; si chaque changement demande un développeur, la boutique vendra à d'anciens prix.

## Étapes de travail

1. **Repositories :** `products.repository.ts` pour les trois tables.
2. **Service :** `products.service.ts` avec les règles du catalogue, et la conversion des doublons et suppressions interdites en erreurs à codes clairs.
3. **Routes :** `/api/admin/categories`, `/variants` et `/products`, forme des requêtes validée par Zod.
4. **Containers de l'admin :** `CatalogPage` pour les catégories et variantes, `ProductsPage` pour les produits et le filtre, `ProductFormPage` pour l'ajout et la modification, et les liens dans `AdminLayout`.
5. **Components :** `components/catalog` et `components/products`, `Select` et `Dialog` dans `components/ui`.
6. **Format de l'argent :** `lib/money.ts` convertit entre les euros saisis et les centimes.

## Questions ouvertes : questions métier

Aucune. Les règles sont écrites dans `product.md`.

## Décisions techniques

- **Retrait du mot de passe Caddy à la demande explicite du propriétaire du projet (2026-12-29),** avant sa première connexion en ligne.
- **Les anciennes valeurs `ADMIN_PASSWORD` restent dans `.env` sur le serveur :** la version précédente en a besoin, et sans elles le rollback échouerait.
- **La catégorie et la variante d'un produit ne changent plus après sa création :** les changer en ferait un autre produit, dont le stock et les commandes ne seraient pas les siens.
- **Tri par numéro `sort_order` :** plus simple que le glisser-déposer, et utilisable au clavier et sur mobile.
- **Prix :** saisi en euros avec au plus deux décimales, envoyé en centimes.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] La page admin s'ouvre sans mot de passe Caddy, le rollback vers la version précédente fonctionne, et tout `/api/admin/*` répond 401 au visiteur et 403 au client.
- [x] Un nouveau produit avec catégorie et variante à 16 € est stocké à 1600 centimes, avec un stock à zéro.
- [x] Un second « Angus haché », ou un nom de catégorie ou de variante en double, est refusé avec un message clair. Des espaces en plus ne contournent pas le contrôle.
- [x] Un prix nul, négatif ou à trois décimales est refusé directement par l'API.
- [x] La suppression d'une catégorie ou d'une variante liée à des produits est refusée ; une non liée est supprimée.
- [x] Masquer et réafficher un produit est enregistré, et rien ne permet de supprimer un produit.
- [x] Le filtre par catégorie reste après refresh et bouton retour.
- [x] Les états chargement, vide et erreur s'affichent, et le formulaire garde la saisie après une erreur.
- [x] Pages correctes à 360, 390, 768 et 1280, et au clavier.

Après le déploiement (Published) :

- [x] L'admin en ligne s'ouvre directement sur la page de connexion, et `/api/admin/products` répond 401 sans connexion.
- [ ] Le propriétaire du projet a ajouté son premier vrai produit.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | In Progress | Travail commencé sur une branche issue de main après la mise en ligne de T02 |
| 2026-12-29 | Implemented | API et écrans réalisés. typecheck, lint, build et tests réussis, écrans testés dans le navigateur |
| 2026-12-29 | Verified | Relecteurs indépendants et 46 tests serveur, écrans dans Chrome à 4 tailles et sur les images finales. 6 remarques corrigées, principalement la perte de la saisie en cas de coupure réseau. L'essai du retrait du mot de passe Caddy a montré que Docker n'appliquait pas seul la nouvelle configuration : corrigé, mise à niveau et rollback testés |
| 2026-12-29 | Verified | Mis en ligne dans 67d25f9 depuis la PR 3, l'admin s'ouvre sans mot de passe Caddy et l'API est fermée aux visiteurs. En attente de l'essai du propriétaire du projet |
