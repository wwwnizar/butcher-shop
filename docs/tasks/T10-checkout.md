# T10 : Confirmation de commande

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [product.md](../product.md) (poids et prix, stock, commandes, livraison), [database.md](../database.md) (`orders` et `order_items`) |
| **Dépend de** | [T04](T04-stock.md), [T07](T07-customer-account.md), [T08](T08-delivery-settings.md) et [T09](T09-cart.md) |

## Quoi : qu'est-ce qu'on construit ?

Le client choisit sa zone, saisit son adresse, son numéro et ses remarques, confirme : la commande est enregistrée, le stock est déduit au même instant, et il voit la page de la commande.

**Dans la tâche :**

- Tables `orders`, `order_items`, et `stock_movements.order_id`.
- `POST /api/orders` avec toutes les règles de prix, de poids et de stock.
- La page de confirmation et la page d'une commande.

**Hors de la tâche :**

- La liste des commandes du client et l'annulation : dans [T11](T11-my-orders.md).
- L'ouverture des commandes aux clients : dans [T13](T13-order-alerts.md). Le serveur en ligne refuse toute commande jusque-là.
- Le paiement en ligne : le paiement est en espèces à la livraison.

## Pourquoi : pour quelle raison ?

**Le problème :** le panier s'arrête au total, aucune commande n'est enregistrée.

**Pourquoi c'est un problème :** c'est l'étape pour laquelle la boutique existe. C'est aussi la plus risquée : une erreur ici, c'est vendre une viande absente, déduire du stock sans commande, ou créer une commande en double que le client refusera de payer.

## Étapes de travail

1. **Couche data :** les deux tables avec leurs contraintes, `order_id` facultatif dans `stock_movements`, et une migration `orders`.
2. **Repository :** `orders.repository.ts`, et réutilisation de `deductStock` de T04.
3. **Service :** `placeOrder` dans `orders.service.ts` : commandes ouvertes ? poids et zone valides ? puis, dans une seule transaction : déduction du stock, enregistrement de la commande et des mouvements.
4. **Routes :** `POST /api/orders` et `GET /api/orders/:id`, toutes deux avec connexion.
5. **Containers :** `CheckoutPage` avec loader et action, et `OrderPage`. Le visiteur est envoyé à la connexion et revient avec son panier.
6. **Components :** `components/orders` avec `CheckoutForm` et `OrderSummary`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Le paiement ? | En espèces à la livraison | En espèces à la livraison (2026-12-29) |
| Comment le client sait-il quand il sera livré ? | Le magasin l'appelle pour convenir de l'heure | Le magasin l'appelle (2026-12-29) |
| Quand le stock est-il déduit ? | À la confirmation ; si un produit manque, toute la commande est refusée | Validé (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Un numéro par tentative de commande (`request_id`) :** généré par le navigateur, avec `UNIQUE`. Si le réseau coupe et que le client renvoie, il récupère la même commande au lieu d'en créer une nouvelle. Désactiver le bouton ne protège pas de ce cas.
- **Déduction dans l'ordre des numéros de produit :** pour que deux commandes contenant les mêmes produits ne se bloquent pas mutuellement.
- **Nom, prix, zone, frais et numéro de contact copiés sur la commande :** tout changement ultérieur ne modifie pas les anciennes commandes.
- **Le numéro de contact est prérempli depuis le compte et modifiable :** une autre personne peut réceptionner. Et un compte administrateur peut n'avoir aucun numéro.
- **Le prix vient uniquement du serveur :** tout prix dans la requête est ignoré, et la page de confirmation relit les prix à l'ouverture.
- **Ouverture des commandes en développement :** directement dans la base locale, car le bouton arrive dans T13. Le site en ligne reste fermé.
- **50 produits au maximum par commande :** protection contre les requêtes énormes.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Une commande valide est enregistrée au statut `new`, le stock baisse, le panier se vide et la page de la commande s'ouvre.
- [x] Total = somme des lignes + frais de livraison, correct même si la requête contient un prix modifié.
- [x] Un poids de 0, 300 ou -250 grammes, ou une commande vide, est refusé directement par l'API.
- [x] S'il reste un kilo et que deux personnes le commandent au même instant, une seule réussit et le solde est nul.
- [x] Une commande de deux produits dont l'un manque est refusée en nommant le produit, le stock de l'autre ne change pas et le panier reste.
- [x] Le même `request_id` deux fois, à la suite ou en même temps, crée une commande et une déduction.
- [x] Deux commandes simultanées des mêmes produits en ordre inverse réussissent sans deadlock.
- [x] Un produit masqué ou une zone supprimée est refusé avec un message compréhensible.
- [x] Commandes fermées : `POST /api/orders` est refusé avec `ORDERS_CLOSED`, même sans passer par l'interface.
- [x] Le visiteur obtient 401, et un client ouvrant la commande d'un autre obtient 404.
- [x] Changer le prix ou les frais après la commande ne la modifie pas.
- [x] La somme des mouvements de chaque produit égale son solde après tout cela.
- [x] Avant de confirmer, le client voit : total approximatif, paiement en espèces, et appel du magasin.
- [x] Le formulaire garde l'adresse après toute erreur ; tailles 360, 390, 768 et 1280 correctes.

Après le déploiement (Published) :

- [ ] Les deux tables existent en production, et la boutique indique que les commandes n'ont pas encore commencé.
- [x] `POST /api/orders` sans connexion répond 401 sur le site en ligne.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
