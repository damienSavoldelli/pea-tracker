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

## Reprise autorisée — 27 novembre 2026

Reprise depuis `46b29fdd20124b08fbdc24629e6cbcd2e8e4f5c6`, branche et
worktree exacts vérifiés propres. Le propriétaire autorise l'installation depuis
les lockfiles existants, les validations ciblées et un nouveau commit local.
Le checkpoint précédent ci-dessus reste une preuve historique, pas l'état actuel.

### Installation et correction F2

`npm ci --ignore-scripts --no-audit --no-fund` : 168 paquets installés, sortie 0.
Aucun script de cycle de vie, audit réseau ou mise à niveau. `package.json` et
`package-lock.json` inchangés. L'installation est propre au worktree D.

La première compilation a échoué : TS2591 sur les imports `node:*` et `process`
du nouveau test CI. Le projet choisit `types: []` ; ajouter des types Node ou
affaiblir tsconfig serait inutile. Correction : renommage du seul test en
`tests/mcp-security-ci.test.mjs`, retrait des trois annotations TypeScript et
mise à jour des deux commandes du workflow. Les cinq assertions sont conservées.
Ce format ESM suit les tests/aides Node existants et supprime le besoin du flag
expérimental strip-types. Extension de l'allowlist .ts à .mjs limitée au même
contrat CI ; aucun fichier applicatif ni périmètre B/C modifié.

| Contrôle après correction | Résultat | Justification |
| --- | --- | --- |
| `npm run typecheck` | Sortie 0 | Résoudre l'échec nouvellement découvert |
| `node --test tests/mcp-security-ci.test.mjs` | 5/5 | Valider le changement de format et les commandes exactes |
| `node node_modules/vitest/vitest.mjs run tests/mcp-security-ci.test.mjs tests/v2-integration.test.ts` | 6/6 | Première exécution locale de la commande synthétique exacte du workflow ; double enregistrement compatible |
| `git diff -- package.json package-lock.json` | Vide | Verrouillage préservé |

Les 5 cas statiques Node et Vitest sont les mêmes cas, pas dix preuves distinctes.
Le sixième cas est le scénario SDK/mémoire existant du job préparé : reprise
justifiée pour qualifier ce job pour la première fois, aucune campagne générale.
Aucun test B relancé, aucune écriture D1. Aucun test de télémétrie inventé.
Linux reste **préparé, non exécuté** : aucun push, dispatch ou lancement distant.

### Vérifications opérationnelles réellement effectuées

- Aides officielles Wrangler 4.158.0 : commandes générales, deployments et
  versions view. La première aide a rencontré EPERM lors de l'écriture du log
  utilisateur ; les opérations distantes autorisées ont ensuite utilisé
  l'escalade normale, sans contournement ni lecture de credentials.
- `node node_modules/wrangler/bin/wrangler.js whoami` : authentification existante
  fonctionnelle, compte et permissions retournés par Wrangler ; aucun jeton lu,
  extrait ou consigné ici.
- `node node_modules/wrangler/bin/wrangler.js deployments status --name pea-tracker-financial-read --json` :
  version nominale déjà connue, à 100 %, cohérente avec la livraison V2.0 acquise.
  Aucune requête métier, aucun changement distant.
- `node node_modules/wrangler/bin/wrangler.js versions view 4f34eb21-29b3-4e7f-bf4d-f1e5ec4019f7 --name pea-tracker-financial-read --json` :
  lecture réussie. Réponse comportant metadata/annotations/resources, aucun
  réglage observability à la racine ou dans resources.script. Les bindings et
  valeurs privées retournés ne sont pas reproduits ni sauvegardés dans Git.
  **L'absence de champ n'établit pas que les logs sont désactivés.**
- Dashboard tenté : hôte d'accès navigateur indisponible ; accès natif Chrome
  refusé (`Computer Use permissions are not granted`). Aucun réglage ouvert,
  changé ou supposé. Pas de demande de nouveaux droits ni extraction OAuth.
- Documentation officielle logs et tarification reconsultée : modalités publiées
  cohérentes avec le checkpoint ; elles ne prouvent pas l'offre du compte.

### Décision

F2 est testé localement, Linux non vérifié. F1 reste bloqué par l'attestation du
forfait, des réglages effectifs, de la consommation partagée et de la rétention.
Le SDK/Wrangler ne sont **plus** un obstacle. Les relevés précis demandés au
propriétaire sont dans [logging-budget.md](logging-budget.md). Aucun plafond
d'émission validé : zéro nouveau log, aucun adaptateur MCP modifié.
