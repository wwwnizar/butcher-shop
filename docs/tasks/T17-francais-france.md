# T17 : Passage au français et à la France

| | |
| --- | --- |
| **Statut** | In Progress |
| **Partie** | Store / Admin / Backend |
| **Branche** | `t17-languages` |
| **Spécifications** | [frontend.md](../frontend.md#apparence-et-expérience-utilisateur), [product.md](../product.md) |
| **Dépend de** | Rien |

## Quoi : qu'est-ce qu'on construit ?

La boutique, l'admin et le serveur passent entièrement au français, pour un magasin en France et des clients français. Une seule langue (le français) et une seule devise (l'euro), sans sélecteur de langue.

**Dans la tâche :**

- Tous les textes d'interface de la boutique et de l'admin, y compris les noms lus par les lecteurs d'écran et le titre des pages.
- Les messages du serveur.
- Les données de démonstration : catégories Charolais, Angus, Wagyu ; variantes Haché, Cubes, À mijoter, Steak, Émincé ; zones de livraison comme « Paris 11e ».
- Les formats : locale `fr-FR`, fuseau `Europe/Paris`, mise en page LTR, montants en euros (stockés en centimes).
- Les numéros de téléphone : mobiles français 06 / 07, stockés sous la forme `0XXXXXXXXX`.
- La documentation et les skills, en français.
- La marque : « Kilo et Quart ».

**Hors de la tâche :**

- Plusieurs langues ou plusieurs devises : possible dans une tâche ultérieure.
- Le renommage `*Piasters` → `*Cents` avec sa migration : c'est l'étape suivante de cette tâche ; elle a besoin de Prisma, bloqué sur ce poste, et sera générée par la CI.
- La réinitialisation des données de démonstration déjà présentes dans la base en ligne : elle demande l'accord du propriétaire au moment du déploiement.

## Pourquoi : pour quelle raison ?

**Le problème :** l'interface, les messages du serveur et les données de démonstration ne sont pas en français et ne correspondent pas à un magasin en France.

**Pourquoi c'est un problème :** le magasin est en France et les clients sont français. Ils ne peuvent ni commander ni gérer le magasin avec une interface, des prix et des numéros qui ne sont pas les leurs.

## Étapes de travail

1. **Boutique :** traduire les textes des `containers/` et des `components/`, et mettre `lang="fr"` et le sens LTR.
2. **Admin :** la même chose.
3. **Formats :** `lib/money.ts`, `lib/weight.ts` et les dates en `fr-FR`, euro et `Europe/Paris`.
4. **Serveur :** messages d'erreur en français, règles des numéros de téléphone français, données de démonstration françaises.
5. **Documentation :** `README.md`, `docs/` et `.claude/skills/` en français.
6. **Essais :** `typecheck`, `lint` et les tests, puis les écrans à 360, 768 et 1280.
7. **Étape suivante :** renommer `*Piasters` → `*Cents` avec la migration générée par la CI.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Quelles langues et quelle devise ? | Français et euro seulement | Français et euro seulement, sans sélecteur de langue (2026-12-31) |
| Où se trouve le magasin ? | — | En France, avec des clients français (2026-12-31) |

Aucune question en attente, sauf l'accord au moment du déploiement pour réinitialiser les données de démonstration en ligne.

## Décisions techniques

- **Pas de bibliothèque de traduction ni de dictionnaires :** il n'y a qu'une langue.
- **L'argent reste stocké en entiers, en centimes ;** les colonnes gardent leur nom `*_piasters` jusqu'au renommage.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [ ] Tous les textes visibles de la boutique et de l'admin sont en français, sans sélecteur de langue.
- [ ] Les messages d'erreur du serveur et le message de coupure réseau sont en français.
- [ ] Les montants s'affichent en euros au format `fr-FR`, les dates à l'heure `Europe/Paris`, et la mise en page est LTR.
- [ ] « 06 12 34 56 78 » et « +33 6 12 34 56 78 » sont stockés sous la forme `0612345678` ; un numéro incomplet ou qui n'est pas un mobile 06 / 07 est refusé pour un client.
- [ ] Sur une base vide, les données de démonstration sont en français, avec des prix en euros et des zones françaises.
- [ ] Aucun fichier du dépôt ne contient de texte en arabe ni de référence à un autre pays que la France pour le magasin.
- [ ] Les écrans de chargement, vide et erreur sont corrects.
- [ ] Aucun défilement horizontal ni texte coupé à 360, 768 et 1280.

Après le déploiement (Published) :

- [ ] Le lien en ligne s'ouvre en français, avec des prix en euros.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-31 | To Do | Plan rédigé (première version : choix entre plusieurs langues) |
| 2026-12-31 | In Progress | Plan remplacé sur décision du propriétaire : français et France uniquement. Travail commencé sur `t17-languages` |
| 2026-12-31 | In Progress | Partie français et France mise en ligne (PR #1, commit `1dea9e8`) : contrôles, tests et test de fumée en ligne réussis. Reste le renommage `*Piasters` et les anciennes données de la base |
