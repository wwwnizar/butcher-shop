# Les tâches

Le suivi de tout le travail. Chaque tâche a un numéro fixe (`T01`, `T02`, ...) et un fichier dans ce dossier.

| Tâche | Titre | Statut | Dernière mise à jour |
| --- | --- | --- | --- |
| [T01](T01-database-catalog.md) | Socle serveur avec Prisma et tables du catalogue | Published | 2026-12-29 |
| [T02](T02-admin-login.md) | Connexion de l'administrateur | Verified | 2026-12-29 |
| [T03](T03-admin-catalog.md) | Gestion du catalogue | Verified | 2026-12-29 |
| [T04](T04-stock.md) | Stock | Verified | 2026-12-29 |
| [T05](T05-product-images.md) | Images des produits | Verified | 2026-12-29 |
| [T06](T06-store-catalog.md) | Parcours de la boutique | Verified | 2026-12-29 |
| [T07](T07-customer-account.md) | Compte client | Verified | 2026-12-29 |
| [T08](T08-delivery-settings.md) | Réglages de livraison | Verified | 2026-12-29 |
| [T09](T09-cart.md) | Panier | Verified | 2026-12-29 |
| [T10](T10-checkout.md) | Confirmation de commande | Verified | 2026-12-29 |
| [T11](T11-my-orders.md) | Commandes du client | Verified | 2026-12-29 |
| [T12](T12-admin-orders.md) | Gestion des commandes | Verified | 2026-12-29 |
| [T13](T13-order-alerts.md) | Alerte de commande et ouverture des commandes | To Do | 2026-12-29 |
| [T14](T14-production-readiness.md) | Préparer le serveur pour les clients | To Do | 2026-12-29 |
| [T15](T15-launch.md) | Lancement | To Do | 2026-12-29 |
| [T16](T16-demo.md) | Version de démonstration | Verified | 2026-12-29 |
| [T17](T17-francais-france.md) | Passage au français et à la France | In Progress | 2026-12-31 |
| [T18](T18-payment.md) | Paiement en ligne | Implemented | 2026-12-31 |

## Le chemin vers le lancement

Le site en ligne est aujourd'hui une version de démonstration ([T16](T16-demo.md)), où les commandes sont ouvertes avec des données fictives. T15 est le moment où de vrais clients peuvent commander ; avant cela, la version de démonstration doit être fermée.

```mermaid
flowchart LR
  T01 --> T02 --> T03 --> T04 --> T06
  T03 --> T05 --> T06
  T06 --> T07 --> T10
  T06 --> T08 --> T09 --> T10
  T10 --> T11 --> T12 --> T13 --> T15
  T03 --> T14 --> T15
```

Les flèches signifient « doit précéder ». Après le lancement : les statistiques.

## Statuts

```mermaid
flowchart LR
  todo["To Do"] --> progress["In Progress"] --> implemented["Implemented"] --> verified["Verified"] --> published["Published"]
```

| Statut | Signification | Qui le fait passer |
| --- | --- | --- |
| **To Do** | Le plan est rédigé, le travail n'a pas commencé | `/plan-new-task` |
| **In Progress** | Le code est en cours d'écriture | `/implement-task` |
| **Implemented** | Le code est terminé, `typecheck` et `lint` réussissent, les critères d'acceptation ne sont pas encore tous testés | `/implement-task` |
| **Verified** | Tous les critères d'acceptation ont été testés avec succès avant le déploiement | `/verify-task` |
| **Published** | La version est en ligne en production et nous l'y avons vérifiée | `/finalize-task` |

## Règles

1. Une tâche avance dans l'ordre, sans sauter de statut. Si un problème apparaît et n'est pas corrigé pendant la même vérification, elle revient à In Progress, et la raison est écrite dans le journal.
2. Chaque changement de statut est inscrit à trois endroits en même temps : le statut en tête du fichier de la tâche, une nouvelle ligne dans le journal, et le tableau ci-dessus.
3. Le journal ne fait que s'allonger ; les anciennes lignes ne se modifient pas.
4. Une ligne Verified et une ligne Published doivent dire comment nous avons vérifié, et la ligne Published donne le numéro du commit.
5. Un travail apparu en cours de route et hors du périmètre devient une nouvelle tâche.
6. Une tâche avec une question métier sans réponse ne commence pas.
7. Chaque tâche a sa propre branche, et le code de `main` ne change que par `/finalize-task`. Les fichiers de planification sont commités à part après leur validation.

La forme d'un fichier de tâche est dans le [modèle](../../.claude/skills/plan-new-task/template.md) : Quoi, Pourquoi, Étapes de travail, Questions ouvertes, Décisions techniques, Critères d'acceptation et Journal.
