# Le produit

« Kilo et Quart » est une boucherie en ligne, en France, qui vend de la viande au kilo. Le client choisit le produit et le poids et commande depuis la boutique ; le boucher gère le catalogue, le stock et les commandes depuis l'admin. Tout est en français, et les prix sont en euros.

## Utilisateurs

| Utilisateur | Utilise | Pour |
| --- | --- | --- |
| Client (`customer`) | La boutique | Parcourir, commander et suivre ses commandes |
| Administrateur (`admin`) | L'admin, et éventuellement la boutique | Gérer le catalogue, le stock et les commandes, et consulter les statistiques |

Détails de la connexion et des droits dans [auth.md](auth.md).

## Catalogue

Le catalogue est fait de deux listes indépendantes, que l'administrateur combine en produits (mix and match) :

- **La catégorie :** le type de viande, comme Charolais, Angus ou Wagyu.
- **La variante (variant) :** la découpe, comme Haché, Cubes, À mijoter, Steak ou Émincé. La liste est la même pour toutes les catégories.
- **Le produit (product) :** catégorie + variante ; c'est ce qui est réellement vendu. Il a son propre **prix au kilo** et son propre **stock**.

Exemple, à titre d'illustration :

| Produit | Catégorie | Variante | Prix au kilo | Stock |
| --- | --- | --- | --- | --- |
| Charolais haché | Charolais | Haché | 16 € | 20 kg |
| Angus haché | Angus | Haché | 22 € | 10 kg |
| Angus steak | Angus | Steak | 45 € | 8 kg |
| Wagyu steak | Wagyu | Steak | 140 € | 3 kg |

- Aucune structure imposée : toute variante peut aller avec toute catégorie, et l'administrateur crée seulement les combinaisons qu'il propose.
- Le stock est tenu par variante au sein d'une catégorie. La vente d'Angus haché n'affecte ni l'Angus steak ni le Charolais haché.

## Boutique

Le client peut :

- Parcourir sans se connecter : choisir la catégorie puis la variante, ou commencer par la variante et voir les catégories disponibles.
- Voir le prix au kilo de chaque produit ; un produit épuisé affiche « Indisponible ».
- Choisir le poids et voir le prix avant d'ajouter au panier.
- Créer un compte, se connecter, et confirmer la commande avec sa zone, son adresse, son numéro de contact et des remarques comme « sans gras ».
- Voir les frais de livraison, les zones et le numéro du magasin, et savoir si les commandes sont fermées.
- Savoir avant de confirmer que le total est approximatif, et que le montant final est fixé après la pesée.
- Voir ses commandes et le statut de chacune, ainsi que le poids réel et le total final après la découpe.

Le panier est conservé dans le navigateur et n'a pas de table dans la base de données.

## Admin

- **Catalogue :** ajouter et modifier les catégories et les variantes, en faire des produits avec leur prix, et masquer un produit de la boutique.
- **Stock :** voir la quantité disponible de chaque produit en kilos, enregistrer une entrée, une perte ou une correction d'inventaire, et consulter l'historique des mouvements.
- **Commandes :** voir toutes les commandes et les filtrer par statut, ouvrir le détail, saisir le poids réel de chaque ligne après la découpe, faire passer la commande au statut suivant ou l'annuler. Une nouvelle commande émet un son tant que l'admin est ouvert sur l'appareil du magasin.
- **Réglages :** définir les frais de livraison, les zones et le numéro du magasin, et ouvrir ou fermer la prise de commandes.
- **Statistiques (détails proposés) :** pour le jour, les 7 derniers jours et les 30 derniers jours :
  - Total des ventes et nombre de commandes. Les ventes sont les seules commandes au statut `delivered`, comptées à la date de la commande, au fuseau `Europe/Paris`.
  - Les produits les plus vendus en kilos et en euros, sur la base du poids réel.
  - Les produits bientôt épuisés, c'est-à-dire avec moins de 5 kg disponibles.

## Règles métier

Ces règles vivent dans le serveur. La boutique et l'admin peuvent en afficher le résultat, mais c'est le serveur qui les applique.

### Poids et prix

1. La vente se fait au poids, et le prix est fixé au kilo.
2. Poids minimal d'une commande : 250 grammes, puis par multiples de 250 grammes. Un kilo et quart = 1250 grammes.
3. Prix d'une ligne = prix au kilo × poids en grammes ÷ 1000, arrondi au centime le plus proche. Le total de la commande est la somme des lignes + les frais de livraison.
4. Le serveur calcule le prix à partir de la base de données. Tout prix venant du navigateur est ignoré.
5. La commande conserve le nom, le prix au kilo et les frais de livraison au moment de la commande : les changer ensuite ne modifie pas les anciennes commandes.

### Poids réel

1. Le total au moment de la commande est **approximatif**, calculé sur le poids demandé.
2. Après la découpe, l'administrateur saisit le poids réel de chaque ligne, et le serveur en déduit le **total final** que paie le client. Le prix au kilo reste celui du moment de la commande.
3. Le poids réel est tout nombre de grammes supérieur à zéro, pas forcément multiple de 250. Aucune limite au dépassement par rapport au poids demandé.
4. La saisie et la correction ne sont possibles que si la commande est en `preparing`. La commande ne passe à `out_for_delivery` que lorsque toutes ses lignes sont pesées.
5. L'écart de poids est répercuté sur le stock : le surplus est déduit, le manque est rendu. Si le stock ne couvre pas le surplus, la saisie est refusée.

### Stock

1. Le stock ne passe jamais sous zéro.
2. La commande déduit le stock au moment de sa confirmation. Si un seul produit manque, toute la commande est refusée et rien n'est déduit.
3. L'annulation d'une commande rend au stock la quantité réellement déduite, écarts de poids compris. Ce qui revient et ne peut pas être vendu est enregistré en perte par l'administrateur.
4. Chaque changement de stock est enregistré comme mouvement : quantité, motif et auteur.

### Commandes

```mermaid
stateDiagram-v2
  [*] --> new
  new --> preparing
  preparing --> out_for_delivery
  out_for_delivery --> delivered
  new --> cancelled
  preparing --> cancelled
  out_for_delivery --> cancelled
  delivered --> [*]
  cancelled --> [*]
```

1. Le statut ne suit que les flèches du schéma.
2. L'administrateur fait avancer les statuts et peut annuler à tout statut avant `delivered`. L'annulation depuis `out_for_delivery` sert au client qui refuse la livraison ou ne répond pas. Le client ne peut annuler sa commande que tant qu'elle est `new`.
3. Le client ne voit que ses propres commandes.
4. Commander nécessite un compte ; la consultation est ouverte à tous.
5. Une même tentative de commande envoyée deux fois crée une seule commande.

### Livraison et paiement

1. Paiement en espèces à la livraison (le paiement en ligne est étudié dans [T18](tasks/T18-payment.md)).
2. Frais de livraison fixes pour toutes les commandes, ajoutés une seule fois par commande.
3. La livraison couvre des zones définies (par exemple « Paris 11e ») et le client choisit la sienne. Hors de ces zones, il ne peut pas commander.
4. Le magasin appelle le client pour convenir de l'heure ; le site ne promet aucun horaire.
5. Quand les commandes sont fermées, la consultation et le panier fonctionnent mais la confirmation est refusée. Les commandes ne s'ouvrent pas sans frais de livraison, numéro du magasin, zone et produit disponible.

Le numéro de mobile d'un client est un mobile français commençant par 06 ou 07, stocké sous la forme `0XXXXXXXXX`.

### Catalogue

1. Les produits se masquent mais ne se suppriment pas, car les anciennes commandes y sont liées.
2. Une catégorie ou une variante ne se supprime pas tant que des produits y sont liés.
3. Un produit masqué n'apparaît pas dans la boutique et ne peut pas être commandé.
4. Une même combinaison ne se crée pas deux fois.

## Critères d'acceptation

- [ ] Un visiteur sans compte peut parcourir les produits et voir les prix.
- [ ] 1250 grammes d'un produit à 16 € le kilo coûtent 20,00 €.
- [ ] Une commande de 300 grammes est refusée.
- [ ] Commande de 1250 grammes à 16 € le kilo : quand le poids réel saisi est de 1300 grammes, la viande coûte au final 20,80 € et le stock baisse de 50 grammes de plus.
- [ ] Si le poids réel est de 1200 grammes, la viande coûte au final 19,20 € et 50 grammes reviennent au stock.
- [ ] Corriger le poids de 1300 à 1280 grammes ne rend que 20 grammes.
- [ ] Une commande avec une ligne non pesée ne peut pas passer à `out_for_delivery`.
- [ ] Le client ne peut ni saisir ni modifier le poids réel.
- [ ] Une requête modifiée dans le navigateur avec un prix plus bas est calculée au bon prix.
- [ ] S'il reste un kilo et que deux personnes le commandent au même instant, une seule réussit.
- [ ] Une commande de deux produits dont l'un manque est refusée, et le stock de l'autre ne change pas.
- [ ] L'annulation d'une commande ne rend le stock qu'une fois, même si la requête est répétée.
- [ ] Changer le prix d'un produit ou les frais de livraison ne change pas le total d'une ancienne commande.
- [ ] Total = viande + frais de livraison, et les frais ne changent pas avec le poids réel.
- [ ] Une commande pour une zone absente de la liste, ou alors que les commandes sont fermées, est refusée.
- [ ] La même tentative de commande envoyée deux fois crée une commande et une déduction.
- [ ] Annuler une commande en `out_for_delivery` rend le poids réel au stock.
- [ ] Une commande `delivered` ne peut ni être annulée ni revenir à un statut antérieur.
- [ ] L'administrateur crée un produit à partir d'une catégorie et d'une variante avec un prix et un stock, et il apparaît dans la boutique.
- [ ] La vente d'un kilo d'Angus haché ne déduit que ce produit ; le stock d'Angus steak et de Charolais haché ne change pas.
- [ ] Créer « Angus haché » une seconde fois est refusé.
- [ ] Les statistiques de ventes ne comptent que les commandes au statut `delivered`.

## Hors de la première version (proposé)

Le paiement en ligne, la récupération de mot de passe pour le client, le choix du créneau de livraison, des frais différents par zone, les notifications sur mobile, les coupons et promotions, les avis sur les produits, plusieurs magasins et une application mobile.
