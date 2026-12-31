# T07 : Compte client

| | |
| --- | --- |
| **Statut** | Verified |
| **Partie** | Backend + Store |
| **Branche** | `t04-order-flow` |
| **Spécifications** | [auth.md](../auth.md), [product.md](../product.md) (boutique) |
| **Dépend de** | [T06](T06-store-catalog.md) |

## Quoi : qu'est-ce qu'on construit ?

Le client crée un compte avec son nom, son e-mail, son mobile et un mot de passe, se connecte, reste connecté et se déconnecte.

**Dans la tâche :**

- `POST /api/auth/register`.
- Les pages d'inscription et de connexion de la boutique, et l'utilisateur courant dans le layout.

**Hors de la tâche :**

- Récupération du mot de passe : pas dans la première version, sur décision du propriétaire du projet.
- Confirmation de l'e-mail : nécessite un service d'e-mail, et le magasin appelle de toute façon le client sur son mobile.
- Modification du compte : le numéro de contact est saisi à chaque commande dans T10.

## Pourquoi : pour quelle raison ?

**Le problème :** la boutique n'a pas de connexion, et commander nécessite un compte.

**Pourquoi c'est un problème :** sans compte, le serveur ne sait pas à qui est la commande : le client ne peut ni la suivre ni l'annuler, et nous ne pouvons pas garantir que personne d'autre ne voit son adresse.

## Étapes de travail

1. **Service :** `registerCustomer` dans `auth.service.ts`, role toujours `customer`, session ouverte aussitôt après.
2. **Numéro de mobile :** `services/phone.ts` normalise et refuse les numéros invalides ; T10 l'utilisera.
3. **Route :** `register` dans `auth.routes.ts`, avec la limite d'inscriptions par IP.
4. **Utilisateur courant :** le loader de `StoreLayout` appelle `me` ; le visiteur est un cas normal, pas une erreur.
5. **Containers :** `RegisterPage` et `LoginPage`, et le bouton de déconnexion dans `StoreLayout`.
6. **Components :** `components/auth` avec `RegisterForm` et `LoginForm`, `TextField` et `PasswordField` dans `components/ui`.

## Questions ouvertes : questions métier

| Question | Recommandation | Réponse |
| --- | --- | --- |
| Peut-on commander sans compte ? | Non, pour que le client suive ses commandes | Compte obligatoire (2026-12-29) |
| Le client a oublié son mot de passe ? | L'administrateur crée un mot de passe temporaire depuis un écran | Pas de solution dans la première version (2026-12-29) |

Aucune question en attente.

## Décisions techniques

- **Mobiles français seulement :** 10 chiffres commençant par 06 ou 07. On accepte `+33` et les espaces, et on stocke une seule forme, `0XXXXXXXXX`.
- **Avertissement sur la page d'inscription :** le mot de passe n'est pas récupérable, avec un bouton pour l'afficher, puisqu'il n'y a pas de récupération.
- **Un e-mail déjà inscrit répond 409 :** sans confirmation d'e-mail, l'inscription ne peut pas le cacher. La page de connexion garde un message unique.
- **Limite d'inscription :** 20 comptes par heure et par IP. Le chiffre est élevé car les réseaux mobiles partagent les IP.

## Critères d'acceptation

Avant le déploiement (Verified) :

- [x] Un nouveau client s'inscrit, se retrouve connecté sous son nom, et le refresh ne le déconnecte pas.
- [x] Une inscription avec `"role": "admin"` crée un compte `customer`.
- [x] Un e-mail déjà inscrit, en majuscules ou avec une espace, est refusé comme doublon.
- [x] « 06 12 34 56 78 » et `+33612345678` sont stockés sous la même forme ; un numéro incomplet ou fixe est refusé.
- [x] Un mot de passe de 7 caractères ou de plus de 72 octets est refusé, et un texte accentué est compté en octets.
- [x] Le client entre dans la boutique, et le même compte sur l'admin obtient 403.
- [x] Après la déconnexion, l'ancien cookie renvoie 401.
- [x] La 21e inscription depuis la même IP en une heure répond 429.
- [x] Un client envoyé à la connexion par le site revient à la même page, et un lien de retour externe est ignoré.
- [ ] (reporté) Le formulaire indique l'erreur à côté du champ. Pour l'instant, un seul message au-dessus du bouton nomme le champ, et la saisie est conservée.
- [x] Gestionnaire de mots de passe et remplissage automatique fonctionnent, tailles 360, 390, 768 et 1280 correctes.

Après le déploiement (Published) :

- [ ] Le propriétaire du projet a créé un compte client sur la boutique en ligne, s'est connecté et déconnecté.

## Journal

| Date | Statut | Détails |
| --- | --- | --- |
| 2026-12-29 | To Do | Plan rédigé |
| 2026-12-29 | Implemented | Réalisée avec le reste du parcours de commande en une seule release, à la demande du propriétaire du projet : l'important est que tout le parcours fonctionne pour la démonstration |
| 2026-12-29 | Verified | Tout le parcours testé dans Chrome sur les images finales à 4 tailles, avec 94 tests serveur, la mise à niveau et l'ancienne version sur la nouvelle base. Un relecteur indépendant n'a rien trouvé qui bloque le déploiement ; ses principales remarques sont corrigées : commande en double après une réponse perdue, et anciens frais de livraison à la confirmation |
| 2026-12-29 | Verified | Mis en ligne dans 7daba9e depuis la PR 4, smoke test réussi et pages ouvertes dans Chrome. En attente que le propriétaire du projet se connecte avec les comptes de démonstration et fasse le parcours pour passer à Published |
