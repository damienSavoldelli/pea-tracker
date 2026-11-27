# Review: V2.1D reprise ciblée

- Rounds: 1
- Started: 2026-11-27

## Round 1 · r-b482

- Date: 2026-11-27
- By: damien savoldelli
- Diff: `46b29fdd20124b08fbdc24629e6cbcd2e8e4f5c6...HEAD` plus working tree
- Axes: code, functional, relevancy
- Verdict: changes-requested
- Score: 4/7 met, 2 unmet, 1 unverified at runtime, 0 out of the diff

### Criteria

- [x] Installation locale depuis lockfile, sans mise à niveau — evidence.md, manifeste/lockfile inchangés.
- [ ] Qualification opérationnelle F1 complète — offre, usage, rétention et paramètres effectifs nécessitent les relevés dashboard.
- [ ] Télémétrie minimale et ses tests — non développés conformément au prérequis non satisfait.
- [x] Compilation et tests ciblés — TS2591 corrigé par ESM .mjs ; compilation 0, Node 5/5, Vitest 6/6.
- [x] Préparation Linux sans lancement distant — workflow borné et commandes qualifiées localement.
- Unverified at runtime: exécution effective Ubuntu/GitHub Actions — aucun lancement distant autorisé.
- [x] Preuves, limites et action propriétaire documentées — evidence.md, logging-budget.md, report.md et inventory.md.

### Findings

Aucun défaut de code ouvert dans le correctif CI. Les assertions du test renommé
sont conservées ; aucun ajout de dépendance, modification de contrat MCP, auth,
D1 ou périmètre B/C. Le renommage .ts → .mjs est limité au même test CI pour
respecter le choix de compilation sans types Node.

Le verdict concerne la mission D complète : les deux critères F1 restent non
satisfaits. Le correctif CI et les preuves sont conservables dans un commit
partiel ; ils ne constituent pas une clôture de D ou une validation Linux.
Pas de preuve de gratuité, de couverture OWASP complète ou de comportement LLM.
