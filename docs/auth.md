# Connexion et droits d'accès

## Décisions

1. **Nous l'implémentons nous-mêmes** dans le serveur, sans service externe comme Auth0 ou Firebase.
2. **Le mot de passe est stocké sous forme de hash bcrypt** ; il n'est jamais enregistré ni écrit dans les logs en clair.
3. **Un seul point d'entrée :** la boutique et l'admin utilisent le même `POST /api/auth/login` et la même table `users`.
4. **Connexion par e-mail** pour l'administrateur et le client. Le numéro de mobile est une donnée de contact pour la livraison, exigée du client seulement.
5. **C'est le role qui fait la différence :** chaque utilisateur a un seul role, `customer` ou `admin`.

| | Boutique | Admin |
| --- | --- | --- |
| `customer` | ✅ | ❌ |
| `admin` | ✅ | ✅ |

## Connexion

Chaque application envoie son nom avec la requête, et le serveur décide selon le role.

```json
{ "email": "name@example.com", "password": "...", "app": "admin" }
```

```mermaid
flowchart TD
  login["POST /api/auth/login"] --> valid{"E-mail et mot de passe corrects ?"}
  valid -- Non --> e401["401<br/>identifiants incorrects"]
  valid -- Oui --> app{"Quelle application ?"}
  app -- store --> ok["200<br/>nouvelle session"]
  app -- admin --> role{"Utilisateur admin ?"}
  role -- Oui --> ok
  role -- Non --> e403["403<br/>compte non autorisé"]
```

En cas de 403, aucune session n'est créée.

**`app` n'est pas la protection.** N'importe qui peut changer sa valeur dans la requête. La vraie protection est que le serveur vérifie le role à chaque requête sur `/api/admin/*` : un client qui envoie `"app": "store"` obtient une session ordinaire et ne peut rien utiliser dans l'admin avec.

## Endpoints

| Endpoint | Rôle |
| --- | --- |
| `POST /api/auth/register` | Nouveau compte depuis la boutique ; le role est toujours `customer`, même si la requête dit autre chose |
| `POST /api/auth/login` | Vérifie les identifiants et ouvre une session |
| `POST /api/auth/logout` | Supprime la session de la base de données et efface le cookie |
| `GET /api/auth/me` | Renvoie l'utilisateur courant et son role, ou 401 |

Réponse à toute requête protégée : `401` sans session valide, `403` avec une session dont le role n'est pas autorisé.

## Sessions

Après la connexion, le serveur génère un token aléatoire, le place dans un cookie et stocke son hash dans la table `sessions`.

- **Pourquoi pas de JWT ?** Ici le logout annule la session immédiatement, et un changement de role agit dès la requête suivante. Un JWT reste valide jusqu'à son expiration.
- **Le cookie :** `HttpOnly` pour que JavaScript ne puisse pas le lire, `Secure` en production, et `SameSite=Lax`.
- **Durée :** 30 jours.
- **Chaque site a sa session :** la boutique et l'admin sont sur deux domaines différents, l'administrateur se connecte donc à chacun séparément avec le même compte. En développement les deux sont sur `localhost`, ils partagent donc le cookie.

## Règles de sécurité

1. Mot de passe d'au moins 8 caractères et d'au plus 72 octets, car bcrypt ignore le reste.
2. Coût bcrypt = 12.
3. Le message d'erreur est le même, que l'e-mail n'existe pas ou que le mot de passe soit faux.
4. Après 10 tentatives ratées pour le même e-mail depuis la même IP en 15 minutes, le serveur répond `429`.
5. L'e-mail est débarrassé de ses espaces et mis en minuscules avant enregistrement et recherche.
6. Les inscriptions sont limitées à 20 comptes par heure et par IP, puis `429`.

## Comptes de démonstration

Le site en ligne est une version de démonstration : les identifiants d'un compte administrateur et d'un compte client sont volontairement affichés sur les deux pages de connexion et sont renvoyés par `GET /api/demo-accounts` à tout le monde. N'importe quel visiteur peut donc modifier les produits et voir toutes les commandes ; il est interdit d'y saisir des données de vrais clients.

Avant la vente réelle : `DEMO_ACCOUNTS: "false"` dans `docker-compose.yml`. Le serveur masque alors les identifiants et ferme les deux comptes et toutes leurs sessions. Les données de démonstration (produits et commandes) restent, et leur suppression demande une décision.

## Le client a oublié son mot de passe

Pas de récupération dans la première version, sur décision du propriétaire du projet (2026-12-29). La page d'inscription en avertit le client. Si nous en avons besoin plus tard, il faudra un service d'e-mail ou un écran dans l'admin.

## Premier administrateur

Il se crée avec une commande sur le serveur ; aucun endpoint ne crée d'administrateur. Si l'e-mail existe, la même commande en fait un administrateur avec le nouveau mot de passe et ferme toutes ses sessions ; c'est la solution si l'administrateur a oublié son mot de passe.

## Critères d'acceptation

- [ ] Un client se connecte à la boutique avec succès.
- [x] Un client essaie d'entrer dans l'admin avec des identifiants corrects : il obtient un 403 et aucune session n'est créée.
- [ ] Un administrateur entre dans la boutique et dans l'admin avec le même compte.
- [x] Un client avec une session de la boutique appelle `/api/admin/orders` : il obtient un 403.
- [x] Un visiteur sans session appelle `/api/admin/orders` : il obtient un 401.
- [ ] Une inscription avec `"role": "admin"` crée un compte `customer`.
- [x] Après le logout, l'ancien cookie renvoie 401.
- [x] Aucun mot de passe ni token lisible dans la base de données ou les logs.
