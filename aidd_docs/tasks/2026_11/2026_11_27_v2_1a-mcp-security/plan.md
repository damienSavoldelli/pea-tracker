---
objective: "Préparer les corrections MCP V2.1 justifiées par les preuves sans modifier le produit pendant V2.1A."
status: implemented
---

# Plan: V2.1 MCP Security & Hardening

Livraison finale autorisée après V2.0.1 : intégration `1f111d1`, CI
`46489185195` réussie (15/15, typecheck). Les états d'attente suivants sont
historiques ; [preuve de livraison source](../../../releases/v2.1.0-validation.md).
F1 reste différé ; aucun déploiement Worker exécuté.

## État courant — en attente de livraison

E committé/poussé à `407efad` ; CI corrigée
[46483827507](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46483827507)
réussie : 15/15 Vitest dont six C et trois B, cinq contrôles Node et typecheck.
GO technique validé ; livraison V2.0.1 prioritaire. Aucune intégration avant sa
référence finale validée, aucun merge main/tag/release/déploiement/nettoyage.
La préparation technique reste implemented ; l'attente concerne la livraison.
Les sections suivantes conservent les checkpoints de préparation antérieurs.

## GO technique validé ; ordre de livraison décidé

Le propriétaire valide E et le report F1, autorise commit/push et vérification
CI, puis demande l'attente de livraison V2.1 derrière V2.0.1. L'intégration
du correctif reste interdite jusqu'à validation de sa référence finale.
[Préparation de reprise](E/integration-handoff.md) ; aucun merge main ni livraison.

## Clôture locale du périmètre retenu — 30 novembre 2026

B/C/F2 intégrés à `fb58e66`, E finalisé localement : matrice consolidée,
README/roadmap/mémoires/RETEX et livraison/rollback préparés. Linux ciblé réussi :
6 C + 3 B + 1 SDK + 5 CI = 15 cas distincts, typecheck ; pas de campagne générale.
Workflow E corrigé pour sélectionner B/C, non committé/poussé/exécuté à distance.
F1 demeure différé et absent ; le statut implemented ne couvre que le périmètre
retenu après arbitrage, ni F1 initial ni une livraison production.
[Rapport E et limites](E/report.md). Source main/patch finale à réexaminer avant
exécution ; V2.0.1 préservé. Aucun merge main, tag, release ou déploiement.

La section suivante conserve les décisions du checkpoint précédent ; le présent
bilan E est l'état local le plus récent.

## Arbitrage du propriétaire — 29 novembre 2026

F1 (événements techniques par outil MCP) est différé et non bloquant pour
la poursuite et la finalisation du périmètre V2.1 retenu. Il reste non développé
et non testé ; le constat de télémétrie insuffisante reste ouvert. Aucun nouvel
événement n'est autorisé par cet arbitrage. La qualification préalable reste
requise pour une éventuelle reprise F1.

B est livré au commit `73853dd`. D est livré partiellement au commit
`e1398bf` (F2/CI et inventaire). Après autorisation distincte du propriétaire,
B puis D sont intégrés et poussés sur `integration/v2.1` au commit `c8016d4`.
C est réalisé et validé localement (six nouveaux tests et typecheck), voir
[rapport C](C/report.md). E reste à réaliser. Le propriétaire autorise ensuite
le commit de C et du pilotage associé, puis le push sur `integration/v2.1`.
Le job synthétique Linux de D
est réussi sur le merge B/D ; il n'exécute pas les trois tests B ni les futurs C.
Voir les preuves consolidées dans evidence.md, section « Reprise du pilotage ».
Cet arbitrage ne vaut pas autorisation de merge, commit, push ou déploiement.

Source: cadrage et découpage validés par le propriétaire le 27 novembre 2026 ; [audit](security.md), [matrice](owasp-matrix.md), [références figées](references.md).

## Phases

| # | Phase | File | Depends on |
| --- | --- | --- | --- |
| 1 | B — qualification des frontières et secrets ; pas de réécriture auth | [phase-1.md](./phase-1.md) | none |
| 2 | D — télémétrie minimale, CI et inventaire | [phase-2.md](./phase-2.md) | none |
| 3 | C — contrats, contexte non fiable et intention | [phase-3.md](./phase-3.md) | 1, 2 |
| 4 | E — intégration et préparation de livraison | [phase-4.md](./phase-4.md) | 1, 2, 3 |

## External sources

| URL | What it settled |
| --- | --- |
| https://github.com/OWASP/www-project-mcp-top-10/tree/165fe0f78ef104459237b4a8e0f6e78db9b02391 | Taxonomie figée et divergence MCP06 |
| https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization | Rôles, validation de destinataire et séparation de l'autorité |
| https://modelcontextprotocol.io/specification/2025-11-25/basic/transports | Origin, transport stateless et HTTP |
| https://modelcontextprotocol.io/specification/2025-11-25/server/tools | Contrat et annotations non constitutives de permission |

## Impact

| Category | Verdict and evidence | Handled in |
| --- | --- | --- |
| runtime | Aucun changement en A ; ajout possible de télémétrie allowlistée seulement dans D | phase 2 |
| regression | Préserver droits, AUD, approbation indépendante et contrats financiers ; preuves acquises réutilisées | phases 1, 3, 4 |
| architecture | Architecture hexagonale/API-first conservée ; pas de PDP/guardrail LLM, serveur ou coffre supplémentaire | phases 1–4 |
| documentation | README/roadmap actualisés ; historique conservé ; matrice et missions manuelles | phases 1–4 |
| operations | Pas de production ni fournisseurs ; D1 local uniquement synthétique si nécessaire et autorisé | phase 4 |

## Rules

| Rule | Why it applies |
| --- | --- |
| AGENTS.md et politique VCS | A : commit/push autorisés ; B/D : commit local autorisé après critères, push/merge réservés au pilote ; installations séparément autorisées |
| Coût et capacités avant télémétrie ; options natives avant outil | D qualifie puis code seulement si justifié ; aucune activation distante/payante |
| Tests serveur, comportement LLM et inventaires distingués | Ne pas forcer une couverture des limites externes |
| Deux sessions maximum, lancées par le propriétaire | B et D indépendants ; C ensuite ; aucune délégation automatique |
| Pas d'édition financière de test sur le réel | Jeux synthétiques uniquement ; aucune écriture distante |
| Cadrage committé avant les branches de travail | Tous les agents utilisent la même preuve et la même référence validée |

## Decisions

| Decision | Why |
| --- | --- |
| B réduit à qualification, C tests/contrats d'abord, D seul lot de code nécessaire dès l'audit | Pas de contournement auth démontré ; F1/F2 sont les changements concrets |
| B et D parallèles, C puis E séquentiels | Tests B séparés ; D possède les wrappers MCP ; C attend leur contrat stabilisé |
| Publication et déploiement V2.1 soumis à un GO distinct | L'autorisation V2.0 ne couvre pas cette version |
