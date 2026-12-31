# T05 : Images des produits

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin + Infra |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [architecture.md](../architecture.md) (décision 10), [database.md](../database.md) (`products.image_url`) |
| **Dépend de** | [T03](T03-admin-catalog.md) |

## Quoi : qu'est-ce qu'on construit ?

Le boucher photographie le produit avec son mobile et envoie l'image depuis l'admin ; elle s'affiche réduite et rapide.

**Dans la tâche :**

- Envoyer, remplacer et supprimer une image par produit.
- Réduire l'image, l'enregistrer dans un volume et la servir depuis `/api/images`.

**Hors de la tâche :**

- Plusieurs images par produit et le recadrage : une image suffit pour la première version.
- L'affichage des images dans la boutique : dans [T06](T06-store-catalog.md).

## Pourquoi : pour quelle raison ?

**Le problème :** il n'y a pas de place pour les images, les produits n'affichent que noms et prix.

**Pourquoi c'est un problème :** le client achète une viande qu'il ne voit pas, et l'image est ce qui le rassure le plus. Envoyée à sa taille d'origine, environ 5 Mo, la page serait lente et coûteuse sur un forfait mobile.

## Étapes de travail

1. **Volume :** `product_images` sur le serveur dans `docker-compose.yml` et `docker-compose.dev.yml`, dossier créé avec les droits `node` dans `server/Dockerfile`.
2. **Stockage des fichiers :** `repositories/images.repository.ts` écrit et supprime les fichiers.
3. **Service :** dans `products.service.ts` : vérifier que c'est bien une image, réduire, enregistrer, mettre à jour le produit, puis supprimer l'ancienne.
4. **Routes :** `PUT` et `DELETE` sur `/api/admin/products/:id/image`, et `GET /api/images/:file` pour tous.
5. **nginx :** limite de taille de requête à 10 Mo dans `admin/nginx.conf`, car la valeur par défaut de 1 Mo refuserait les photos de mobile.
6. **Admin :** `components/products/ImageUploader` dans `ProductFormPage`, avec aperçu et état d'envoi.

## Questions ouvertes : questions métier

Aucune.

## Décisions techniques

- **Bibliothèque `sharp` :** testée dans `node:24-alpine` avec l'utilisateur `node` sur un volume : la réduction en WebP fonctionne, un fichier qui n'est pas une image est refusé, et les données de géolocalisation sont retirées de l'image.
- **Version conservée :** WebP de 1200 pixels de large au maximum ; l'original n'est pas conservé.
- **Fichier envoyé directement comme body :** `express.raw` suffit pour une image, sans bibliothèque multipart.
- **Formats acceptés :** JPEG, PNG et WebP. La version précompilée de `sharp` ne lit pas le HEIC, le sélecteur de fichier ne demande donc que ces formats.
- **Nom de fichier aléatoire et unique :** le navigateur peut le mettre en cache indéfiniment, et un changement d'image apparaît tout de suite.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Une image JPEG de 8 Mo s'envoie derrière nginx et s'enregistre sous 500 Ko, dans la bonne orientation.
- [x] L'image enregistrée ne contient aucune donnée de géolocalisation.
- [x] Un fichier de plus de 10 Mo, ou un texte avec l'extension `.jpg`, est refusé avec un message compréhensible et l'ancienne image reste.
- [x] Remplacer ou supprimer l'image supprime l'ancien fichier du volume.
- [x] L'image reste après le déploiement d'une nouvelle version et le redémarrage du serveur.
- [x] Une tentative de lire un fichier hors du dossier avec `../` renvoie 404.
- [x] Un envoi sans administrateur répond 401 ou 403.
- [x] Page correcte à 360, 390, 768 et 1280 ; l'envoi est visible en cours et ne part pas deux fois.

Après le déploiement (Published) :

- [ ] Le propriétaire du projet a envoyé une photo depuis son mobile sur l'admin en ligne et elle s'affiche. Sur iPhone, la photo de l'appareil est acceptée.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
