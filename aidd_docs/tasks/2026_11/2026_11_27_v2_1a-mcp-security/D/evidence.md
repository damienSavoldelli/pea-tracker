# Preuves D — 27 novembre 2026

## Base et autorisation

- Worktree vérifié : `/Users/damiensavodelli/Documents/www-dev/pea-tracker-v2.1d`.
- Branche vérifiée : `feat/v2.1d-mcp-observability`.
- HEAD initial : `07963e4aec66dea170563f7278e93068112b7468`, confirmé
  explicitement par le propriétaire avant modification ; arbre initial propre.
- AGENTS, VCS, skill local git-commit, phase-2, contrat D, references,
  security, matrice OWASP, ownership et report-template lus. Aucune relance A.
- Installation et tests dépendant de services externes ne sont pas autorisés
  implicitement ; aucune installation ou écriture D1 réalisée.

## Résultats distincts

| Objet | Développé | Vérifié localement | Vérifié externe |
| --- | --- | --- | --- |
| F1 événements par callback | Non : prérequis non attestés | Aucun test de télémétrie | Aucun |
| Budget logs / confidentialité | Qualification documentaire et estimation | Configurations publiques inspectées | Documentation officielle consultée, aucun compte Cloudflare interrogé |
| F2 workflow V2.1 | Oui, préparation locale | 5 contrôles statiques passés avec Node | Aucun workflow distant exécuté |
| Compilation / scénario SDK in-memory du workflow | Commandes préparées | Non exécutées : dépendances absentes | Non vérifié Linux |
| Options sécurité GitHub | Comparaison et décision documentées | Manifestes/workflows inspectés | Visibilité et sous-ensemble security_and_analysis lus via API officielle |
| Inventaire compositions | Oui | Sources et manifestes publics inspectés | Déploiements et clients non vérifiés |

Les cinq cas nouveaux vérifient : déclencheurs V2.1, permissions minimales sans
override, Actions épinglées/credentials checkout désactivés, commandes et env
bornés sans secret/fournisseur, timeout/concurrence par ref. Ils ne sont pas
des tests de protections serveur MCP, ni une évaluation LLM.

## Choix de mise en œuvre F2

Le fichier `.yml` emploie le sous-ensemble JSON de YAML, analysable sans dépendance
par `JSON.parse` ; cela évite installation ou parseur YAML artisanal. Le test
s'enregistre dans Node natif ou Vitest selon le runner ; la variable `VITEST` est
documentée par [Vitest](https://vitest.dev/config/). Exécution native prouvée ;
compatibilité Vitest et compilation restent non vérifiées ici. Les SHA checkout
et setup-node reprennent ceux du workflow V2 suivi, sans nouvelle Action.

Déclencheurs futurs : push sur intégration V2.1 et branche D, PR vers intégration
V2.1, aucun déclencheur main/schedule/dispatch/privileged PR. Le workflow vérifie
sa politique, prépare `npm ci --ignore-scripts --no-audit --no-fund`, la compilation,
puis seulement le nouveau test et le scénario SDK historique `v2-integration`
dont la fixture sélectionne explicitement la mémoire. Aucun test B/C absent
n'est référencé. Le premier push futur pourra déclencher la CI ; ce lot ne pousse
pas et ne lance pas de workflow. Un check versionné ne configure pas une règle
de protection de branche.

## Commandes et limites

| Commande exécutée | Résultat | Portée |
| --- | --- | --- |
| `pwd` ; `git status --short --branch` ; `git rev-parse HEAD` (commandes séparées) | Base exacte, propre avant modification | Aucun autre worktree consulté |
| `node --version` ; `npm --version` | Node v22.14.0, npm 10.9.2 | Outils présents, pas une installation |
| `ls node_modules/vitest/vitest.mjs node_modules/typescript/bin/tsc collector/.venv/bin/python` | Trois chemins absents | Suites/compilation indisponibles, pas installées |
| `command -v uv pip-audit tsc vitest wrangler gh` | uv et gh présents ; autres absents | Pas de Wrangler utilisable constaté |
| `npm help audit` ; `uv help pip` | Aides locales consultées | Aucun audit réseau lancé |
| `gh api repos/damienSavoldelli/pea-tracker --jq '{visibility, archived, security_and_analysis}'` | Premier essai réseau échoué ; reprise autorisée réussie | Métadonnées seules, état détaillé dans native-security-options |
| `node --experimental-strip-types --test tests/mcp-security-ci.test.ts` | **5/5 passés**, zéro échec | Contrôle statique du workflow, sans SDK/D1/réseau ; avertissement expérimental attendu de Node 22 |

Preuves acquises réutilisées sans exécution : cadrage A, frontière SDK de 4 Mio,
tests d'autorisation/journal, contrats et intégration Linux V2 historiques cités
dans [references.md](../references.md). Aucun résultat historique n'est attribué
au snapshot D, aucune couverture complète OWASP ou immunité LLM revendiquée.

Voir [budget](logging-budget.md), [options natives](native-security-options.md),
[inventaire](inventory.md) et [rapport](report.md) pour la décision et les limites.
