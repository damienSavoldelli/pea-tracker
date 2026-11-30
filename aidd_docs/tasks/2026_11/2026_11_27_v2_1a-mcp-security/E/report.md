# V2.1E — finalisation et GO/NO-GO

## État final — en attente de livraison après V2.0.1

E committé et poussé sur `integration/v2.1` :
`407efadcb19c819d34dad3423c4a8a77e2346943`.
[CI corrigée 46483827507](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46483827507)
réussie sur ce SHA, Ubuntu 24.04 / Node 22.14.0. Étapes et journal officiel lus :
typecheck réussi ; Vitest **15/15 dans quatre fichiers**, dont **C 6/6**, **B 3/3**,
SDK 1/1 et politique CI 5/5. Les cinq contrôles Node passent aussi et recoupent
ceux de Vitest. Sélection explicite B/C constatée dans la commande et leurs
résultats, sans campagne générale ni relance locale.

**V2.1 est placée en attente de livraison.** Priorité V2.0.1, aucune intégration
avant validation de sa référence finale. Guide/README main `9258556` à préserver
selon la [reprise préparée](integration-handoff.md). Aucun merge, tag/release,
déploiement ou nettoyage. F1 reste différé/non bloquant ; GO technique conservé.
Le suivi de preuve et d'attente est documentaire uniquement, avec `[skip ci]`
pour ne pas répéter le run acquis ; application/tests/workflow restent ceux testés.
Les sections suivantes conservent les checkpoints et autorisations précédents.

## Validation du propriétaire et publication de la branche

Le propriétaire valide le GO technique E et le report non bloquant F1, puis
autorise le commit/push et la vérification de la CI corrigée. Ordre de livraison
retenu : **V2.0.1 avant V2.1.0**. La référence finale V2.0.1 doit être validée
avant toute intégration ; [reprise préparée](integration-handoff.md).
Le checkpoint local ci-dessous conserve son état avant commit. Le résultat CI
et le placement en attente seront consignés après observation, sans nouveau test
local ni réouverture d'audit. Aucun GO de production n'est donné par cet accord.

## Checkpoint technique local

30 novembre 2026. Worktree pilote V2.1 uniquement, branche `integration/v2.1`,
HEAD initial `fb58e665a0e2395a7e31c88bed8b0c3a3825820f`, arbre initial propre.
Plan/prompt E et preuves A/B/C/D réutilisés ; aucun nouvel audit général.
Temps actif non mesuré. Aucun agent, autre session ou autre worktree manipulé.

## Décision

**GO technique pour le périmètre V2.1 retenu et la revue de livraison.**
Six tests C et seules régressions MCP/CI affectées passent sous Linux local.
Les documents de livraison sont préparés. **NO-GO pour une exécution immédiate
de publication/déploiement** : cette mission ne l'autorise pas ; source finale,
état main/V2.0.1 et configuration/version de rollback devront être figés lors
de la livraison. Aucun défaut technique bloquant n'est identifié dans ce lot.

F1 est **différé par décision explicite**, non développé et non testé ; il ne
conditionne plus la finalisation V2.1. La consommation agrégée, les enrichissements
et l'exhaustivité des journaux restent inconnus. Ce risque résiduel ne devient
ni une correction implémentée ni une nouvelle demande de relevé au propriétaire.

## Périmètre consolidé

| Lot | Référence et résultat réutilisé | Résultat E |
| --- | --- | --- |
| A | `07963e4`, audit ciblé/références figées, borne SDK 4 Mio/deux 413 | Pas de nouvel audit/probe ; matrice historique conservée sous une synthèse actuelle |
| B | `73853dd`, trois cas et typecheck locaux | Trois cas répétés uniquement comme régressions des wrappers MCP modifiés par C |
| D | `e1398bf`, F2/CI/inventaire ; F1 absent | Sélection CI corrigée pour B/C, sans nouvelle infrastructure/permission |
| B/D intégrés | `c8016d4`, Linux hébergé vert | Preuve limitée au contenu du workflow à cette date |
| C | `fb58e66`, six nouveaux cas et typecheck Mac ; descriptions seulement | Six cas qualifiés pour la première fois sous Linux ; aucune nouvelle logique métier |
| E | Travail local, non committé/non poussé | Workflow/policy, docs, mémoire, matrice et procédure ; aucun déploiement |

La [matrice consolidée](../owasp-matrix.md) distingue couvert, partiel,
non vérifié et report F1 ; elle n'est ni certification ni score OWASP.
[F4](../C/field-purpose.md) reste une décision de compatibilité sans retrait
de champs. Les descriptions ne prouvent pas l'immunité d'un modèle.

## Couverture réelle et validation Linux

Les runs hébergés [46243918946](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46243918946)
et [46252389753](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46252389753)
passent le contrat CI (cinq cas Node), typecheck et six cas Vitest : les mêmes
cinq contrôles CI + un SDK. **Ils n'exécutent ni B ni les six tests C.** Une CI
verte à `fb58e66` n'était donc pas une preuve Linux de C.

E ajoute B/C dans la commande explicite du workflow, et adapte l'assertion qui
fige cette commande. Déclencheurs integration/D et PR vers integration inchangés,
aucun main/schedule/dispatch, `contents: read`, Actions épinglées, timeout 10 min,
pas de secret/fournisseur ni nouvelle Action. La future publication du workflow
est distincte de sa validation locale ; aucun push/run distant pendant E.

Docker était arrêté ; son démarrage a été autorisé. Image locale réutilisée,
`sha256:086e87b86b2e38b1d1717319bf2cf9266a69664669b27a16872ff67fdc3e4974`.
Linux arm64, Node 22.23.4, SDK 1.32.2, Vitest 5.1.0, TypeScript 7.0.2.
Tous les enregistrements de packages non racine du lockfile de l'image sont
identiques au lockfile du worktree (versions/résolutions/intégrités incluses).
Seule la racine diffère : licence absente dans l'image et jose déjà présent
transitivement plutôt que déclaré directement. Les manifestes courants sont
montés en lecture seule. Aucun `npm ci` ni téléchargement effectué dans E.
Ce contrôle n'est pas un audit des fichiers binaires de l'image.

Conteneur éphémère `--rm --pull=never --network=none`, sans port, secret, binding
ou volume D1. Montages read-only limités aux sources publiques `src`, `tests`,
`scripts`, `.github`, `aidd_docs/api`, package/lockfile et tsconfig ; aucun montage
de `.git`, credential, configuration privée ou dossier V2.0.1. Écritures éventuelles
du runner uniquement dans la couche éphémère. Commandes exécutées séquentiellement :

```sh
node --test tests/mcp-security-ci.test.mjs
npm run typecheck
node node_modules/vitest/vitest.mjs run tests/mcp-security-ci.test.mjs tests/mcp-context-contracts.test.ts tests/mcp-security-boundaries.test.ts tests/v2-integration.test.ts
```

| Contrôle Linux | Résultat | Pourquoi le rejouer |
| --- | --- | --- |
| Politique workflow Node | 5/5, sortie 0 | Commande du workflow modifiée, nouveau périmètre exact |
| Typecheck | Sortie 0 | Qualification Linux de la composition B/C et du candidat E |
| C contexte/catalogue | 6/6 | Première exécution Linux de ces nouveaux cas |
| B frontières | 3/3 | Wrappers/descriptions MCP changés par C ; recommandation B de vérifier leur traversée après intégration |
| SDK intégration | 1/1 | Découverte unique, descriptions et coexistence des adaptateurs touchés |
| Politique workflow Vitest | 5/5 | Présente dans la commande exacte du job ; mêmes cas que Node |

Total **15 cas distincts Vitest / 4 fichiers**, 993 ms indiquées par le runner ;
les cinq cas Node se recoupent, pas vingt cas distincts. Aucune suite Python,
campagne fournisseur, base D1 ou ancienne suite financière générale relancée.
Linux local ARM64/Node 22.23.4 ne prouve pas l'exécution du futur workflow hébergé
x64/Node 22.14.0, ni un comportement déployé. Pas de build financier avec
configuration privée ; sa préparation appartient au futur GO de livraison.

## Écart avec main et indépendance V2.0.1

Lecture des objets Git uniquement, sans fetch/checkout/merge : un commit local main
absent d'integration, `9258556f3171c184c75975e13621244db9d548e3`.
Il ajoute `API-FIRST-MCP-AI-GUIDE.md` (1 113 lignes) et une section README
(31 lignes). Guide historique V1–V1.1.5 ; pas de code, test, workflow, migration,
dépendance ou configuration runtime. La lecture ciblée porte sur ce périmètre
et l'interaction avec V2.1, pas sur un nouvel audit éditorial du guide.

Interaction documentaire : README modifié des deux côtés. Le futur merge doit
conserver le guide et sa section, ainsi que le résumé V2.1 ; ne pas remplacer
README par un côté entier ni écraser le tree main. Pas de raison technique
d'importer ce commit dans la branche pour exécuter les tests C. Aucun merge fait.

La référence locale `fix/v2.0.1-instrument-registration` pointait d'abord à
`c7cf0c5`, puis a avancé à `f39d49e63ad6eabdf431afc7a4903e25ef8d0047`
pendant E. Lecture du diff et des preuves de ce commit via objets Git seulement :
préparation administrative incrémentale gardée/metadata-only dans deux scripts,
trois fichiers de tests, procédure/preuves/plan et ajout dans codebase-map.
Aucun adaptateur MCP, service métier, schéma, migration, dépendance ou workflow
modifié ; pas de nouvel outil public, catalogue 15/26 conservé selon ses preuves.
Les résultats de V2.0.1 restent ceux de son rapport, sans reprise de ses tests.

Seul fichier commun au lot E : `aidd_docs/memory/codebase-map.md` (deux ajouts
de sections à conserver au futur merge). Pas de dépendance technique de C/E sur
les scripts du correctif à cette référence. Son worktree et son travail non
committé restent inaccessibles à cette inspection et non modifiés. Tout nouveau
commit exigera une vérification ciblée avant composition ; si des outils changent
ultérieurement, réconcilier le catalogue au lieu de forcer l'ancien compte.
Aucun développement V2.0.1 absorbé, promesse de qualification D1/production,
rebase, push ou livraison de ce correctif dans E.

## Livraison et limites

[Notes anglaises préparées](../../../../releases/v2.1.0.md),
[procédure livraison/rollback](../../../../releases/v2.1.0-delivery.md).
Pas de migration V2.1, changement auth/finances/collecteur ou nouveaux logs F1.
Source finale à arbitrer avec le main alors courant et le correctif indépendant,
puis autorisations spécifiques de merge/publication/déploiement. Aucune nouvelle
campagne générale exigée si seuls docs et descriptions inchangées sont combinés ;
réexécuter seulement ce qu'un conflit ou un nouveau correctif affecte réellement.

Restent non vérifiés : production négative/replay/concurrence déjà hors preuve,
inventaire exhaustif distant/clients, comportement LLM, réception du catalogue
après futur déploiement et exécution hébergée du workflow E. Aucun de ces points
n'est revendiqué comme corrigé par cette livraison de descriptions/tests.

## Contrôles finaux du lot local

Liens locaux, whitespace, marqueurs appariés et recherche ciblée de motifs sensibles
sur 16 documents candidats : réussis ; `git diff --check` : sortie 0. Contrôle
de diff sans changement depuis `fb58e66` dans domaine/services/auth, migrations,
collector, manifestes/lockfile et configurations Workers suivies. Relecture de la
sélection workflow et de son assertion : seuls ces deux fichiers changent côté
validation ; aucun changement applicatif supplémentaire dans E.

Index Git inchangé/vide ; travaux E non committés et non poussés. Aucun hook de
synchronisation, merge, tag/release, déploiement, accès financier, opération D1
ou suppression de worktree. Proposition de commit ultérieur, sous autorisation :
`docs(security): finalize V2.1 evidence and targeted Linux validation`.
