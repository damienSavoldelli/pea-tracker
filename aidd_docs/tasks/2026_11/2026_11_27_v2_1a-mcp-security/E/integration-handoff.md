# V2.1 — reprise après livraison V2.0.1

Final authorization received: delivered V2.0.1 `7dbb429` is accepted for integration.
The preparation below is historical; see the [final delivery record](../../../../releases/v2.1.0-validation.md).

Décision du propriétaire après validation du GO technique E : livrer V2.0.1
avant V2.1.0. Commit/push de E et observation de la CI corrigée autorisés ;
aucune intégration V2.0.1 tant que sa référence finale n'est pas validée.
Ni merge main, tag, release, déploiement, ni nettoyage de worktree ici.

## Références à ne pas confondre

- V2.1 est préparée depuis `fb58e66` ; la preuve finale E sera liée au SHA
  effectivement testé par la CI, sans autoréférence dans son commit.
- Main `9258556f3171c184c75975e13621244db9d548e3` ajoute le guide
  `API-FIRST-MCP-AI-GUIDE.md` et sa section README : les conserver.
- V2.0.1 `f39d49e` est le checkpoint examiné pendant E. Sa branche pointe ensuite
  à `c1765bf` lors de la préparation du commit E : référence intermédiaire
  observée, **pas** référence finale acceptée ni contenu intégré/qualifié ici.
  Ne pas utiliser automatiquement la pointe d'une branche mobile comme accord.

## Reprise future, après validation explicite de la référence finale

1. Relever le SHA final accepté et les preuves de livraison V2.0.1, puis le main
   alors courant. Examiner uniquement les nouveaux diffs depuis les checkpoints
   connus ; préserver les résultats acquis. Ne pas toucher au travail non committé
   des autres worktrees ni importer leurs configurations privées.
2. Préparer l'intégration autorisée dans le worktree V2.1, depuis la référence
   acceptée ou le main livré qui la contient. Ne pas cherry-pick/rebase/merge
   automatiquement ; sélectionner l'opération lors de cette reprise autorisée.
3. Réconcilier `aidd_docs/memory/codebase-map.md` : conserver les sections V2.0.1
   et V2.1. Pour README, conserver le guide de `9258556` et le résumé V2.1 ;
   préserver le fichier du guide lui-même, sans remplacement global du tree.
4. Au checkpoint `f39d49e`, V2.0.1 change seulement les scripts de préparation
   administrative et leurs tests/procédures, sans nouveau MCP ni migration.
   Vérifier cette absence d'interaction sur la référence finale : si elle change
   le catalogue, les schémas ou une dépendance, qualifier les seules surfaces
   réellement affectées. Ne pas forcer 15/26 si un changement approuvé l'étend.
5. Si seuls les ajouts documentaires se croisent, conserver les preuves Linux/CI
   de E et celles du correctif. Ne pas rejouer les campagnes fournisseur, D1 ou
   financières. Tout conflit applicatif résolu nécessite ses régressions ciblées.
6. Mettre à jour la source candidate et les notes V2.1.0 pour distinguer l'héritage
   V2.0.1 livré du propre périmètre V2.1. La version stable de rollback sera celle
   réellement en service immédiatement avant V2.1, afin de préserver V2.0.1.

Le report F1 et le GO technique E restent acquis : cette reprise ne rouvre ni
OWASP ni la télémétrie. [Procédure de livraison](../../../../releases/v2.1.0-delivery.md).
