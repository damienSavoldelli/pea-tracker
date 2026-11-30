# Preuves et limites V2.1A

## E publié sur la branche et CI validée — attente de livraison

Commit E `407efadcb19c819d34dad3423c4a8a77e2346943` poussé sans force.
[Run 46483827507](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46483827507)
réussi : Ubuntu 24.04, Node 22.14.0, typecheck, 15/15 Vitest (6 C, 3 B, 1 SDK,
5 CI), cinq contrôles Node identiques. Noms des quatre fichiers, commande et
résultats lus dans le journal ; aucune simple déduction depuis un statut vert.

V2.1 attend la livraison préalable V2.0.1 et sa référence finale validée.
[Reprise d'intégration préparée](E/integration-handoff.md), pas exécutée.
Main `9258556` et les autres worktrees préservés ; aucun tag/release/déploiement.
GO technique/report F1 acquis, aucune réouverture d'audit ou de télémétrie.
Les mentions non committé/non exécuté ci-dessous sont les checkpoints historiques.

## Consolidation E — 30 novembre 2026

E reprend `fb58e66` propre sur `integration/v2.1`, sans autre worktree.
[Rapport GO/NO-GO, environnement et commandes](E/report.md).
Linux local arm64/Node 22.23.4 sans réseau : six C, trois B, un SDK et cinq
contrôles CI Vitest réussis (15/15), cinq contrôles Node identiques et typecheck
réussis. Aucun replay général ; B/SDK ciblés à cause des wrappers/descriptions
modifiés par C, politique CI rejouée car la sélection du workflow change.

La CI verte à `fb58e66` ne sélectionnait pas B/C. Le candidat E les référence
explicitement ; son assertion de commande est corrigée. Aucun nouveau workflow
hébergé exécuté : preuve Linux locale, pas promesse de CI déjà publiée.
Docker démarré sous autorisation, image existante sans pull ni installation,
sources publiques read-only, conteneur éphémère supprimé à la sortie.

Main-only `9258556` examiné via objets Git : guide historique + section README,
aucune interaction runtime. Préserver ces ajouts au futur merge ; aucun merge ici.
Le correctif V2.0.1 reste indépendant : sa référence avance de `c7cf0c5` à
`f39d49e` pendant E. Diff/preuves de ce dernier commit examinés via objets Git :
préparation administrative offline et tests, aucun changement MCP/runtime ; seul
codebase-map est commun à E. Aucun accès à son travail non committé ni replay
de ses tests ; ce lot n'en prouve pas la qualification D1/production.
L'état réel main/patch/runtime sera à réexaminer avant livraison.

F1 explicitement différé, non développé/testé et non bloquant suivant la décision
du 29 novembre. [Matrice actuelle](owasp-matrix.md),
[notes anglaises](../../../releases/v2.1.0.md),
[livraison et rollback préparés](../../../releases/v2.1.0-delivery.md).
E ne commet/pousse/fusionne rien et ne publie/déploie rien ; statut local préparé.
Les sections suivantes conservent les états datés des checkpoints antérieurs.

## Reprise du pilotage — 29 novembre 2026

Lecture seule depuis le worktree d'intégration V2.1 : branche `integration/v2.1`,
HEAD `07963e4`, arbre initial propre. Branches locales B et D aux commits
`73853dd` et `e1398bf`, base commune `07963e4` ; aucun lot intégré.
Les références distantes locales sont des données en cache, sans fetch.

Rapports lus dans les objets Git, sans accès aux autres worktrees :
B terminé (trois cas synthétiques et typecheck consignés) ; D partiel
(typecheck, cinq contrôles Node, six tests Vitest consignés, dont les mêmes
cinq contrôles et un scénario SDK/mémoire). Aucun de ces tests n'est relancé.
Linux reste non exécuté pour V2.1.

Relevés du dashboard transmis par le propriétaire le 29 novembre :

- Offre Workers Free, statut Active.
- Réglages présentés pour le Worker financier en production : logs activés,
  persistés, sampling 100 %, invocation logs désactivés ; traces activées,
  persistées, sampling 10 % ; aucune destination d'export disponible affichée.
- Rétention non affichée sur cette capture. Consommation agrégée non établie :
  la capture Billing montre uniquement Spectrum « No data », sans preuve sur
  l'usage Workers Logs. Aucun zéro implicite.

Documentation officielle relue le 29 novembre, distincte d'une mesure du compte :
[Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)
annonce pour Free 200 000 événements/jour et trois jours de rétention jusqu'au
30 novembre. [Observability pricing](https://developers.cloudflare.com/observability/pricing/)
annonce dès le 1er décembre 0,5 Go/jour partagés au niveau du compte et sept
jours de rétention ; sur Free, l'ingestion s'arrête au plafond jusqu'au reset
quotidien à 00:00 UTC, sans dépassement facturé. Cela ne démontre ni la marge
disponible ni l'exhaustivité des journaux. Les enrichissements automatiques
Cloudflare restent à qualifier avant toute reprise de F1.

Décision explicite du propriétaire : F1 différé et non bloquant pour avancer
et finaliser V2.1. Absence d'événements par outil conservée comme limite connue,
sans prétendre corriger F1/MCP08. Aucun code émetteur ajouté ; aucun nouveau
relevé demandé. Les rapports historiques B/D et leurs limites restent préservés.
Cette reprise documentaire ne constitue ni une livraison ni une autorisation
de merge, commit, push, déploiement ou deuxième session.

### Intégration B/D autorisée ensuite le 29 novembre

Le propriétaire autorise explicitement les merges locaux B puis D et les pushs.
B est intégré par fast-forward vers `73853dd`, puis D sans conflit par merge
`c8016d482cc1aa80f264295a272e802c82e0c5ec` (parents B et D).
Le snapshot D indexé est identique au livrable `e1398bf` ; contrôle whitespace
indexé réussi, aucun adaptateur applicatif ni contrat financier modifié.
Aucun test acquis relancé localement. Le push de `integration/v2.1` vers la même
branche origin est confirmé réussi, sans force. Main et les branches de mission
ne sont pas modifiées ; aucun déploiement ni deuxième session lancé.

Les trois documents du pilote (plan, missions, présentes preuves) restent des
modifications locales non indexées et non poussées, faute d'autorisation explicite
de commit documentaire séparé.

La CI déclenchée automatiquement par ce push est **réussie** :
[run 46243918946](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46243918946),
SHA `c8016d482cc1aa80f264295a272e802c82e0c5ec`, job `synthetic`, Ubuntu 24.04,
Node 22.14.0. Installation figée sans scripts/audit, typecheck, cinq contrôles
Node et six cas Vitest réussis (les mêmes cinq contrôles plus le scénario
SDK/mémoire). Statut et étapes lus via `gh run view`, résultats confirmés dans
le log officiel ; aucun rerun/dispatch ajouté. Première preuve Linux du job D
sur la base B/D intégrée, pas une validation de toute V2.1 : les trois tests B
ne sont pas exécutés par ce workflow et C reste à réaliser.

### C réalisé ensuite dans le worktree pilote

Le propriétaire autorise la poursuite C ici, puis l'installation locale depuis
le lockfile. `npm ci --ignore-scripts --no-audit --no-fund` réussit (168 paquets),
manifestes inchangés. Aucun nouveau worktree, branche ou agent.
Descriptions de trois adaptateurs MCP complétées sans changement des schémas,
callbacks ou enveloppes ; inventaire de finalité et six nouveaux tests en mémoire.
`node node_modules/vitest/vitest.mjs run tests/mcp-context-contracts.test.ts` :
6/6, 507 ms ; `npm run typecheck` : sortie 0. Aucun test acquis relancé localement.
[Contrat et inventaire](C/field-purpose.md), [rapport C](C/report.md).
C validé localement uniquement à ce checkpoint, sans commit/push/déploiement. Le job Linux D
acquis ne sélectionne pas les tests C. E et une éventuelle qualification Linux C
restent distincts ; les descriptions ne prouvent pas le comportement d'un LLM.

Le propriétaire autorise ensuite explicitement le commit et le push de C avec
les documents de pilotage associés. Validations locales acquises réutilisées,
sans relance des tests ; contrôles de diff et de snapshot indexé avant commit.
SHA final et résultat du push sont restitués après exécution. Aucun déploiement.

## Référence et worktree

- V2.0.0 livrée : `c7cf0c53a1088431d0a5b43da29b3480f5f21806`.
- Lecture fraîche de main distant et du tag annoté résolu : mêmes SHA ; release publique non draft du 25 novembre 2026.
- Point de départ local propre sur main ; seul worktree enregistré au début : pea-tracker. Aucun worktree historique supposé encore présent.
- Nouveau worktree sibling : `pea-tracker-v2.1`, branche `integration/v2.1`, créée depuis ce SHA ; pas de commit/push/merge.
- Le Git système affiche une demande d'acceptation de licence Xcode. Le binaire déjà installé des Command Line Tools fonctionne ; aucune licence acceptée ni configuration système modifiée.
- Aucune dépendance copiée/installée dans le nouveau worktree ; le probe SDK utilise l'installation déjà présente du checkout V2.0 pour des données synthétiques.

## Réutilisation

Linux 118 TypeScript + 91 Python, run 45636475608, application 630f4aa ; puis acceptation de production V2.0 et migrations 0008/0009 préservant les données. Pas de replay de ces suites ni de nouvelle affirmation de succès de collecte depuis la livraison.

Les tests cités dans la matrice sont des preuves de code et résultats historiques, pas des exécutions de ce cadrage. Les contrôles client REST/ChatGPT restent attribués au propriétaire.

## Contrôles nouveaux

Référence OWASP figée par commit et blob ; observation du SDK 1.32.2 / protocoles supportés ; lecture des wrappers de taille ; probe synthétique déclaré/stream, limite 4 194 304 octets : HTTP 413 dans les deux cas, zéro réseau et aucune donnée financière.

Validateur officiel du plan AIDD : **VALID**, après correction de quatre marqueurs création/modification de fichiers futurs. Les contrôles de liens locaux, des motifs de secret/chemin privé et du diff final ont été effectués ; aucun code applicatif ni index Git modifié. L'interdiction de sous-agents prévaut sur la revue indépendante suggérée par le skill de planification : aucune revue indépendante lancée, auto-relecture seulement.

## Arrêt

A s'arrête au cadrage. Les futurs lots ne démarrent pas sur des documents non committés. Prochaine décision : approbation du plan, puis autorisation de commit du cadrage et des missions choisies. Aucune autorisation de livraison V2.0 n'est réutilisée pour V2.1.

## Autorisation de préparation des missions — 27 novembre 2026

Le propriétaire valide A, B parallèle à D puis C/E, autorise le commit/push documentaire du pilote et la création des deux worktrees au même SHA A. Chaque agent B/D peut terminer ses tests nouveaux nécessaires, documenter et committer localement sans confirmation intermédiaire ; push et merges restent au pilote. Aucun agent lancé.

Le contrôle de confidentialité et le validateur documentaire sont exécutés pour ce commit uniquement ; aucun nouvel audit A ni test applicatif acquis. Les quotas/coûts/rétention logs et les options natives GitHub sont des prérequis de D, pas des résultats acquis de cette préparation. Les prompts définitifs recevront le SHA A après commit ; les gabarits suivis ne peuvent contenir le hash de leur propre commit.
