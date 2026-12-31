# T02 : Connexion de l'administrateur

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Admin |
| **Branche** | `t02-admin-login` |
| **Spécifications** | [auth.md](../auth.md), [database.md](../database.md) (`users` et `sessions`), [backend.md](../backend.md), [frontend.md](../frontend.md) |
| **Dépend de** | [T01](T01-database-catalog.md) au statut Published |

## Quoi : qu'est-ce qu'on construit ?

Le boucher se connecte à l'admin avec son e-mail et son mot de passe, voit qu'il est connecté sous son nom, et se déconnecte. Toute requête sur `/api/admin` sans administrateur connecté est refusée par le serveur.

**Dans la tâche :**

- Tables `users` et `sessions`.
- `login`, `logout` et `me`, et protection de tout `/api/admin/*`.
- Une commande serveur qui crée le premier administrateur et change son mot de passe s'il l'oublie.
- Dans l'admin : React Router, la page de connexion et la structure dans laquelle vivront toutes les pages de gestion.

**Hors de la tâche :**

- Inscription client et écrans de connexion de la boutique : inutiles avant les commandes. L'endpoint accepte déjà `"app": "store"`, puisqu'il est commun aux deux.
- Gestion du catalogue : tâche suivante (T03).
- Retirer le mot de passe Caddy : première étape de T03, après avoir vérifié que la vraie connexion fonctionne en ligne. D'ici là, le boucher saisira deux mots de passe.

## Pourquoi : pour quelle raison ?

**Le problème :** l'admin n'a qu'un mot de passe Caddy sur la page, et `/api` est ouvert depuis le domaine de la boutique. Le serveur ne sait pas qui lui parle.

**Pourquoi c'est un problème :** dès qu'on ajoute la gestion des produits, quiconque connaît l'adresse de l'API peut changer les prix ou vider le stock sans passer par la page admin. Sans cette connexion, le catalogue reste vide faute de moyen sûr d'ajouter des produits.

## Étapes de travail

1. **Couche data :** `users` et `sessions` dans `contract.prisma`, et une migration nommée `auth`.
2. **Repositories :** `users.repository.ts` et `sessions.repository.ts`.
3. **Service :** `auth.service.ts` avec la connexion, la déconnexion, l'utilisateur courant, la création de l'administrateur et la limite des tentatives ratées. Chaque règle de `auth.md` a un test de succès et un test de refus.
4. **Middleware :** un qui identifie l'utilisateur par le cookie, un qui exige le role `admin`, monté une seule fois sur tout `/api/admin`. Plus la conversion des erreurs métier en réponses HTTP.
5. **Routes :** `auth.routes.ts` pour `login`, `logout` et `me`, avec validation par Zod.
6. **Commande administrateur :** `src/scripts/create-admin.ts` appelle le même service. Elle prend le nom et l'e-mail et demande le mot de passe sans l'afficher.
7. **Socle de l'admin :** installer React Router, `routes.tsx` à la place de `App.tsx`, et `api/client.ts` pour toutes les requêtes au serveur et leurs erreurs.
8. **Containers :** `LoginPage`, `AdminLayout` (nom de l'utilisateur, bouton de déconnexion et emplacement du menu) et une `HomePage` simple. Le loader d'`AdminLayout` appelle `me` et redirige vers `/login` s'il n'y a pas d'administrateur connecté.
9. **Components :** `components/auth/LoginForm`, `Button` et `TextField` dans `components/ui` pour les pages suivantes.
10. **Documentation :** la commande administrateur, en local et sur le serveur, dans le README du projet.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Qu'est-ce qui vient après T01 ? | La connexion de l'administrateur, nécessaire à l'ajout de produits | Connexion de l'administrateur (2026-12-29) |
| Connexion par mobile ou par e-mail ? | Le mobile, nécessaire à la livraison | L'e-mail (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Bibliothèque `bcrypt` :** testée dans `node:24-alpine` ; un hash de coût 12 prend environ 0,16 seconde.
- **Compteur de tentatives ratées en mémoire du serveur :** nous n'avons qu'un serveur. Il est remis à zéro au redémarrage, ce qui est acceptable.
- **Adresse du client derrière les proxies :** la requête passe par Caddy puis nginx, Express ne doit donc faire confiance qu'à ces deux-là. Sinon tout le monde aurait la même IP, ou n'importe qui pourrait falsifier la sienne.
- **E-mail inexistant :** le serveur fait une comparaison bcrypt factice, pour que le temps de réponse ne révèle pas qui a un compte.
- **IPv6 dans le réseau Docker :** tous les visiteurs IPv6 arrivaient avec l'adresse de Docker, n'importe qui pouvait donc bloquer la connexion du propriétaire du magasin. Le proxy a maintenant un second réseau (`edge`) avec IPv6, et le comptage IPv6 porte sur le réseau du visiteur (/64), dans lequel il peut changer d'adresse. Modifier le réseau existant a été essayé et a bloqué le déploiement à mi-chemin.
- **Sessions expirées :** supprimées à chaque nouvelle connexion, sans job dédié.
- **Retour après connexion :** vers la page demandée, à condition que ce soit un path interne à l'admin.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Un administrateur se connecte avec les bons identifiants, voit son nom, et le refresh ne le déconnecte pas.
- [x] Un e-mail en majuscules ou suivi d'une espace ouvre le même compte.
- [x] Un mot de passe faux et un e-mail inexistant donnent le même message et le même 401.
- [x] Un client avec les bons identifiants sur l'admin obtient un 403 avec un message compréhensible, sans session créée.
- [x] Le même compte administrateur avec `"app": "store"` se connecte.
- [x] Tout path sous `/api/admin`, même inexistant, répond 401 au visiteur et 403 au client, depuis le domaine de la boutique comme de l'admin.
- [x] Après la déconnexion, l'ancien cookie renvoie 401, de même qu'une session expirée.
- [x] Passer le role d'un utilisateur d'administrateur à client lui ferme `/api/admin` dès la requête suivante.
- [x] La 11e tentative ratée en 15 minutes répond 429, sans affecter un utilisateur d'une autre IP. Testé derrière les proxies.
- [x] Un mot de passe de moins de 8 caractères ou de plus de 72 octets est refusé par la commande administrateur.
- [x] La commande administrateur sur un e-mail existant change le mot de passe et ferme toutes ses anciennes sessions.
- [x] Ni mot de passe ni token lisibles dans la base ou les logs.
- [x] Ouvrir une page interne de l'admin sans connexion redirige vers `/login`, puis y revient après connexion. Un lien de retour vers un site externe est ignoré.
- [x] Page de connexion : bouton désactivé pendant l'envoi, message clair si le serveur est arrêté, et l'e-mail reste saisi après une erreur.
- [x] Pages correctes à 360, 390, 768 et 1280, au clavier, et le gestionnaire de mots de passe reconnaît les champs.

Après le déploiement (Published) :

- [x] `/api/admin/test` sur le domaine de la boutique en ligne répond 401.
- [ ] Le propriétaire du projet a créé son compte avec la commande sur le serveur, et s'est connecté puis déconnecté de l'admin en ligne.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé, les deux questions métier ont leur réponse |
| 2026-12-29 | In Progress | Implémentation commencée sur `t02-admin-login` |
| 2026-12-29 | Implemented | Tables, sessions, droits et commande administrateur, page de connexion et structure de l'admin. Réussis : `typecheck`, `lint` et `build` dans les deux parties, 25 tests serveur, et essai des écrans dans Chrome |
| 2026-12-29 | Verified | Tous les critères testés sur les images finales derrière Caddy et nginx, avec la mise à niveau depuis la version en ligne et le rollback, et les écrans dans Chrome à 4 tailles et au clavier. Un relecteur indépendant a fait 5 remarques, toutes corrigées, principalement : une connexion avec l'ancien mot de passe pendant son changement, et les visiteurs IPv6 comptés comme un seul. 33 tests réussis |
| 2026-12-29 | Verified | Mis en ligne dans aa4d50f depuis la PR 2, smoke test réussi, `/api/admin` répond 401 sur le domaine de la boutique, et les visiteurs IPv6 arrivent avec leur adresse. En attente que le propriétaire du projet crée son compte et se connecte pour passer à Published |
