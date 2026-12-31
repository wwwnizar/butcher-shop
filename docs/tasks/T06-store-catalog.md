# T06 : Parcours de la boutique

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (boutique, poids et prix), [frontend.md](../frontend.md) |
| **Dépend de** | [T04](T04-stock.md) et [T05](T05-product-images.md) |

## Quoi : qu'est-ce qu'on construit ?

Tout visiteur ouvre la boutique sur son mobile, choisit le type de viande et la découpe, voit l'image et le prix au kilo, choisit le poids et voit son prix.

**Dans la tâche :**

- L'API publique du catalogue.
- Le socle de la boutique : React Router, le layout, l'identité de la marque, les pages d'erreur et « Page introuvable ».
- La page des produits avec le filtre, et la page produit avec le choix du poids.

**Hors de la tâche :**

- Le bouton « Ajouter au panier » : dans [T09](T09-cart.md), car le panier a son propre state.
- La recherche par saisie : le catalogue est une courte liste, les deux filtres suffisent.

## Pourquoi : pour quelle raison ?

**Le problème :** la boutique en ligne n'est qu'une page avec le nom de la marque.

**Pourquoi c'est un problème :** le client n'a aucun moyen de connaître les produits et les prix sans appeler le magasin. Toutes les étapes de commande partent de cette page.

## Étapes de travail

1. **Service :** dans `products.service.ts` : seulement les produits visibles, et la quantité commandable de chacun.
2. **Règle du poids :** `services/weight.ts` avec le minimum, les multiples et le calcul du prix ; T10 utilisera les mêmes fonctions.
3. **Routes :** `GET /api/categories`, `/variants`, `/products` et `/products/:id`.
4. **Socle de la boutique :** `routes.tsx`, `api/client.ts`, `StoreLayout`, couleurs et espacements de la marque dans `index.css`.
5. **Containers :** `ProductsPage` avec le filtre dans l'URL, `ProductPage`, `NotFoundPage`.
6. **Components :** `components/products` avec `ProductCard`, `CatalogFilters` et `WeightPicker`.
7. **Affichage :** `lib/money.ts` et `lib/weight.ts`.

## Questions ouvertes : questions métier

Aucune. La limite de 250 grammes est validée (2026-12-29).

## Décisions techniques

- **L'API renvoie `availableGrams` au lieu du solde :** le solde arrondi à l'inférieur au multiple de 250 grammes. À zéro, le produit est « Indisponible ».
- **Le filtre ne propose que les choix ayant des produits visibles :** pour que le client n'arrive pas sur une page vide.
- **Le prix affiché est calculé dans le navigateur, pour l'affichage seulement,** avec le même arrondi ; le serveur le recalcule à la commande.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Un visiteur sans compte voit les produits et leurs prix, et filtre par catégorie, variante, ou les deux.
- [x] Un lien avec filtre ouvre le même résultat, et le bouton retour fonctionne.
- [x] Un produit masqué n'apparaît pas dans la liste, et son lien direct ouvre « Page introuvable ».
- [x] Un produit avec 200 grammes en stock affiche « Indisponible » et ne permet pas de choisir un poids.
- [x] 1250 grammes d'un produit à 16 € affichent 20,00 €.
- [x] Le poids augmente et diminue de 250 grammes, sans descendre sous 250 ni dépasser le disponible.
- [x] La réponse de l'API ne contient ni `stock_grams` ni les produits masqués.
- [x] Produit sans image, nom long, catalogue vide et serveur arrêté : chaque cas s'affiche correctement.
- [x] Les images se chargent quand elles apparaissent, et la page ne saute pas pendant le chargement.
- [x] Pages correctes à 360, 390, 768 et 1280, au clavier, et le sens de lecture est correct.

Après le déploiement (Published) :

- [ ] Les vrais produits apparaissent avec images et prix sur la boutique en ligne depuis un mobile, sans erreur dans la console.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
