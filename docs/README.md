# Spécifications de Kilo et Quart

Ce dossier est la référence des décisions du projet : on écrit d'abord ce qui est attendu ici, puis le code est écrit d'après ces documents.

| Fichier | Répond à la question |
| --- | --- |
| [product.md](product.md) | Quel est le produit ? Que font le client et l'administrateur ? Quelles sont les règles métier ? |
| [architecture.md](architecture.md) | Quelles sont les parties du système, et de quoi chacune est-elle responsable ? |
| [backend.md](backend.md) | Les couches du serveur, et où va chaque code ? |
| [frontend.md](frontend.md) | Les containers, les components, le state et les routes ? |
| [database.md](database.md) | Pourquoi PostgreSQL ? Et à quoi ressemblent les tables (ERD) ? |
| [auth.md](auth.md) | Qui peut accéder à quoi, et comment ? |
| [tasks](tasks/README.md) | Sur quoi travaille-t-on, et où en est chaque tâche ? |

## Méthode de travail

Le travail suit une méthode spec-driven : d'abord la spécification, puis une tâche, puis le code. Chaque étape a son skill dans `.claude/skills` :

| Skill | Ce qu'il fait | Statut de la tâche ensuite |
| --- | --- | --- |
| `/plan-new-task` | Rédige la tâche avec le modèle et pose les questions métier | To Do |
| `/implement-task` | Implémente sur une branche selon les règles backend et frontend | Implemented |
| `/verify-task` | Revue de code, contrôle de l'UI et du mobile, et critères d'acceptation | Verified |
| `/finalize-task` | Dernière relecture, merge sur `main`, et contrôle de la version en ligne | Published |

Les statuts et le tableau de suivi sont dans [tasks](tasks/README.md). Un critère d'acceptation des spécifications est coché `[x]` une fois implémenté et testé.

## Qui décide quoi ?

- **Décision métier** (ce que voit le client, le prix, la politique de la boucherie) : elle est posée au propriétaire du projet avec une recommandation. Tant qu'il n'y a pas de réponse, la recommandation est écrite avec la mention **(proposé)**. Toute tâche qui applique une règle portant cette mention doit d'abord poser la question.
- **Décision technique :** elle est prise à partir des décisions présentes ici, écrite avec sa raison, sans question.

## Questions métier ouvertes

Aucune dans les spécifications pour le moment ; les questions sur le paiement en ligne sont dans [T18](tasks/T18-payment.md). Les questions d'avant le lancement ont toutes eu leur réponse le 2026-12-29, et les réponses sont fixées dans les spécifications. Le détail des statistiques est encore **(proposé)** et sera demandé avec sa tâche, après le lancement.
