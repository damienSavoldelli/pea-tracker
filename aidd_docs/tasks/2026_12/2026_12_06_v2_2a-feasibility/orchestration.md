# V2.2-A — Orchestration du développement

## OPT-02 / OPT-03 P1.2 — instructions locales, 23 décembre 2026

Base autorisée : checkpoint P0 `5411ca5a357dc8e9be28492848d1e33397ead72b` ;
branche dédiée `docs/opt02-opt03-orchestrator-efficiency`, sans commit ni publication.
Les trois optimisations P1.1 sont inscrites dans les
[instructions natives AIDD SDLC](../../../../AGENTS.md#native-aidd-sdlc), source
unique des règles applicables. Aucun nouveau framework, skill, script ou format
d'artefact séparé ; les sorties structurées des rôles existants sont conservées.
Frame/Deliver/Check, les contrôles indépendants et les autorisations sont inchangés.

### Preuves réutilisées et faisabilité

P1.1 porte exclusivement sur B2.4, le 23 décembre entre 12h33 et 12h41 Paris :
principal à 21/58 appels, environ 6,19 M/7,86 M tokens totaux, entrées de 283–303 k
tokens par appel, 99,3 % des entrées en cache. Sa lecture de trois fichiers a
restitué 9 549 caractères ; ces fichiers ont ensuite été examinés indépendamment.
Une attente de 10 s puis un sommeil de 20 s et trois commits successifs, dont un
correctif rédactionnel final, motivent les deux autres optimisations. Ces preuves
sont réutilisées sans nouvelle extraction ni diagnostic ; elles ne chiffrent pas
un gain réalisable ou un coût financier.

La signature native disponible de `collaboration.wait_agent` attend une mise à
jour de la boîte de réception ; elle peut aussi rendre la main sur interruption
utilisateur ou expiration. Son délai est paramétrable (minimum 10 s, défaut 30 s).
Le retour annonce une mise à jour : il ne remplace pas le contenu du résultat.
Une attente bornée à 60 s au plus permet de supprimer la succession wait/sleep
pour le même événement, sans SDK ni mécanisme additionnel. Cette capacité est
vérifiée dans le contrat d'outil exposé, sans lancer d'agent ou d'attente de test.

Les règles réduisent les lectures et restitutions choisies par le principal ;
elles ne suppriment pas les instructions imposées par l'hôte et ne compactent pas
automatiquement l'historique déjà chargé. Aucun gain ni comportement en nouvelle
mission réelle n'est encore qualifié. Un hôte dépourvu d'attente événementielle
reste une limite explicite, sans chantier de remplacement.

### Mesure lors de la prochaine mission réelle autorisée

Réutiliser son contrat et sa clôture pour consigner, sans créer un autre rapport :

| Optimisation | Mesure ciblée | Critère de qualification |
| --- | --- | --- |
| Contexte du principal | Appels, tokens entrée/cache/sortie, lectures détaillées répétées et volume restitué | Moins de lectures répétées et de contexte ajouté à périmètre comparable ; chaque décision reste liée au candidat et à une preuve ; aucune gate omise |
| Coordination | Attentes/sommeils pour un même résultat, tours modèle d'attente, délai de remontée des blocages | Aucune succession wait/sleep inutile ; pas de blocage perdu, délai conforme à l'urgence du contrat et messages de progression conservés |
| Clôture | Reprises rédactionnelles évitables, preuves/limites manquantes, mesures indisponibles | Une restitution consolidée sans reprise évitable ; aucun zéro inventé, résultat des contrôles indépendants conservé et validation humaine maintenue |

Comparer à P1.1 uniquement si périmètre, candidat et conditions sont comparables ;
sinon donner les valeurs observées sans annoncer un gain causal ou financier.
Mesurer les états réellement disponibles ; P0 reste prospectif et ses rapports
enrichis nécessitent l'ingestion native. Tout manque de mesure reste indisponible.
Cette consigne ne déclenche ni nouvelle mission, ni ingestion, ni délégation.

### Contrôles de cette modification

Modifications documentaires uniquement : revue ciblée du différentiel, contrôle
des liens ajoutés et des espaces. Aucun audit, test applicatif, retest B2.4,
rapport télémétrique, sous-agent, changement de modèle/effort ou opération distante.
Les états historiques ci-dessous ne décrivent pas la qualification de P1.2.

## État acquis et préparation B2 — 20 décembre 2026

Les PoC SDLC 01/02 sont terminés : délégation native parallèle et séquentielle
confirmée sur données synthétiques ; les deux reviewers ont trouvé les six défauts
connus, sans supériorité démontrée de la revue indépendante. L'isolation effective
par worktrees avec délégation native reste à démontrer. Les propositions d'expérience
ci-dessous sont historiques, pas une demande de nouveau PoC ni de retest.

La [préparation B2](../2026_12_20_v2_2b-migration/plan.md) prévoit Codex natif avec
AIDD : un orchestrateur et deux spécialistes maximum simultanément, missions
indépendantes, développeurs sur worktrees isolés, aucune délégation récursive,
revue indépendante sur candidat identifié et validation humaine avant intégration.
Mesurer quotas, temps, interventions humaines et résultats ; réutiliser les preuves
acquises. Aucun agent ni worktree supplémentaire n'est lancé ici. La procédure
interne détaillée de revue et les informations commerciales privées ne sont pas
publiées. B1 est clos ; B2 est préparé, non démarré. Les états du 6 décembre restent
historiques.

6 décembre 2026. **Étude documentaire et inspection locale uniquement.**
Statut courant : A clos par validation propriétaire ; le processus de la première
PR a été exécuté ensuite sous autorisation séparée, avec preuves réutilisées au §7.
Les procédures « proposées / sans exécution » des §5–6 restent leurs états préparatoires.
[Cadrage](plan.md), [stockage prioritaire](storage.md).
Cette étude concerne les agents qui travaillent sur le dépôt ; G1–G3 concernent
des workflows métier consommateurs de PEA Tracker. Leurs permissions, budgets,
états et critères ne se confondent pas.

## 1. Capacités et disponibilité observées

| Surface | Preuve / capacité | Limite de qualification |
| --- | --- | --- |
| Coordination actuelle | [RETEX V2.1](../../2026_11/2026_11_27_v2_1a-mcp-security/retex.md) : deux sessions manuelles maximum, base commune, branches/worktrees isolés, intégration propriétaire | Fait acquis ; durée/quotas/gain par agent non mesurés ; aucune autonomie revendiquée |
| Session présente | Outils de délégation/coordination exposés, quatre places concurrentes annoncées en incluant le pilote ; environnement partagé ; workspace-write/on-request | Disponibilité déclarée par l'environnement, pas testée ; aucun sous-agent lancé ; le prompt interdit leur usage ici ; worktrees non automatiques |
| CLI installé | `codex --version` : **0.174.0** ; aides `codex`, `codex exec`, `codex app-server` inspectées sans lancer de mission | Warning local `could not create PATH aliases: Operation not permitted` ; aides/version obtenues ; aucun contournement ni nouvelle session |
| CLI natif | Aide expose `exec`, `resume`, `fork`, `--worktree`, sandbox et politique d'approbation ; `exec` expose `--json`, `--output-schema`, `--output-last-message` | Interfaces détectées, pas exécutées ; la présence d'un flag ne prouve ni accès modèle ni isolation effective ni quotas |
| App server | Aide locale : interface expérimentale disponible ; documentation officielle pour clients, événements et approbations | Serveur non démarré ; compatibilité protocole/runtime et coût d'entretien à qualifier avant intégration |
| Codex SDK | [Guide officiel](https://learn.chatgpt.com/docs/codex-sdk.md) : API de threads et reprise ; documentation TS et Python | Non déclaré dans les manifests projet inspectés ; installation système non établie, aucun import ni test ; ne pas supposer l'accès effectif |
| AIDD installé | Catalogues context/dev/pm ; contrats, plans par phases et preuves ; skills batch/implement inspectés | `10-batch` délègue via l'hôte ; ce n'est pas preuve d'un ordonnanceur durable, de budgets durs ou d'isolation par worktree. Aucun skill Orchestrator trouvé dans le cache AIDD inspecté ; ne pas conclure à l'absence de toute autre installation |

Sources Codex consultées le 6 décembre :
[sous-agents](https://learn.chatgpt.com/docs/agent-configuration/subagents.md),
[mode non interactif](https://learn.chatgpt.com/docs/non-interactive-mode),
[SDK](https://learn.chatgpt.com/docs/codex-sdk.md),
[source TS](https://github.com/openai/codex/tree/main/sdk/typescript).
Le TS expose notamment `startThread`, `run`, `runStreamed`, `resumeThread` et une
sortie structurée ; son README décrit un pilotage CLI/JSONL. Le guide Python décrit
un pilotage app-server/JSON-RPC. Documentations courantes et runtime installé ne
sont pas une combinaison qualifiée : épingler versions et vérifier signatures
sur la version retenue avant PoC. Le SDK Codex n'est pas OpenAI Agents SDK.

La documentation native décrit délégation, contextes séparés et collecte des
résultats ; chaque agent ajoute consommation et coordination. Les outils de cette
session partagent le workspace : ne pas déduire une isolation disque du contexte
conversationnel. Une reprise retrouve un thread ; elle ne garantit pas que son
commit, ses fichiers ou ses autorisations soient encore actuels.

### Authentification, abonnement, quotas et facturation

[Authentification officielle](https://learn.chatgpt.com/docs/auth.md) distingue
connexion ChatGPT et clé API ; [tarification](https://learn.chatgpt.com/docs/pricing)
distingue usage d'abonnement et consommation API facturée. La présence d'un SDK
n'accorde aucun crédit API. Identifier le mode retenu, le plan éligible, les modèles,
les restrictions workspace et quotas restants avant expérience. L'aide locale ne
prouve aucun de ces droits. Aucun secret/configuration d'authentification n'a été lu.

Les quotas conversationnels ne se déduisent pas du nombre de messages ; contexte,
modèle, outils et sous-agents comptent. L'accès natif peut consommer l'enveloppe
existante sans achat additionnel ; cela ne signifie pas gratuité ni coût nul.
Pour API : tarif/date, tokens entrée/cache/sortie, éventuels appels/outils et plafond
monétaire explicite. Pour abonnement : quota observable avant/après et coût marginal
non attribuable si le compte ne fournit pas de mesure. Aucun SDK/API payé, compte
ou crédit supplémentaire n'est activé par ce cadrage.

## 2. Comparaison et décision proposée

| Option | Bénéfice plausible | Coût / risque | Disposition |
| --- | --- | --- | --- |
| Manuelle actuelle + AIDD | Faible outillage, contrôle humain acquis, contrats et worktrees déjà compris | Coordination/recopie humaines, reprise à vérifier, métriques manquantes | **Fait acquis**, baseline maintenue |
| Native Codex + AIDD | Délégation de lectures indépendantes, restitution au pilote, contexte mieux réparti | Tokens, fichiers partagés/conflits, résumé incomplet, quota et permissions ; gains inconnus | **Faisabilité conditionnelle**, premier essai si autorisé |
| CLI/SDK léger + AIDD | Mission structurée, suivi des événements et reprise répétable ; CLI JSONL peut suffire avant dépendance SDK | Stockage d'état/logs, gestion d'erreur, signaux d'arrêt et approbations ; maintenance/version/auth à qualifier | **À étudier**, seulement si manque mesuré du natif |
| Orchestrateur spécifique | Politique/coordination sur mesure si exigences réellement absentes | Plus de code, tests, privilèges, dette, coût et modes de panne | **Reporté** ; aucune création ni sélection de framework |

AIDD apporte conventions de travail et artefacts ; Codex apporte exécution et
interfaces. Aucun ne dispense d'un contrat, d'une revue du différentiel ou des gates
opérationnels. Les défauts d'un skill ne prévalent pas sur une autorisation de mission :
par exemple les commits proposés par `02-implement` restent interdits sans accord.

## 3. Contrat de mission réutilisable proposé

Ce gabarit documentaire n'est ni un fichier exécutable ni une nouvelle configuration.
Tout champ non renseigné qui change permissions/budget/acceptation bloque le lancement.

| Champ | Contenu obligatoire |
| --- | --- |
| Identité / statut | Identifiant stable de mission, propriétaire, pilote, version du contrat, proposé/autorisé/en cours/arrêté/revu |
| Objectif / périmètre | Un résultat observable, livrables et exclusions ; métier ou développement explicitement distingués |
| Base | SHA complet de départ, dépendances et hashes des entrées utiles ; état index/arbre, travail concurrent préexistant |
| Dépendances | Contrats/preuves acquis, tâche bloquante, condition de début ; pas de dépendance artificielle pour créer des rôles |
| Fichiers | Allowlist exacte des sorties ; chemins partagés réservés au pilote ; exclusions code/finance/secrets/configuration ; permission de lecture distincte de l'écriture |
| Branche / worktree | Branche/chemin de travail approuvés, base et propriétaire ; isolation vérifiée avant accès ; pas de création/suppression implicite |
| Contribution / PR | Unité de changement cohérente, branche source/cible et base/head SHA ; PR brouillon puis prête, lien spécification/mission/commits/preuves ; création/publication uniquement si autorisées |
| Développeur / reviewer / intégrateur | Auteur responsable du correctif ; reviewer distinct en contexte et mission, sans correction du candidat ; pilote responsable de l'intégration ; propriétaire responsable de la décision humaine finale, aucune auto-approbation par agent |
| Contrat de review | Périmètre exact base/head/diff et hash si non committé, modèle/session, critères, indépendance et limites ; findings fichier/ligne, sévérité, scénario, preuve, correction attendue ; verdict IA consultatif lié au SHA |
| Décision d'intégration | Tests réellement exécutés sur le candidat, findings résolus ou arbitrés explicitement, version finale réexaminée si changée ; validation humaine datée sur SHA final et base cible ; aucun merge automatique ni bypass |
| Contexte | AGENTS, décisions récentes, contrats et preuves ciblés ; sections anciennes seulement si utiles ; résumé de reprise sourcé |
| Actions autorisées | Lecture/édition/test local précisément nommés, outils et réseau admis, nombre de sessions/agents ; autorisations Git séparées |
| Actions interdites | PEA réel, secrets, nouveaux fournisseurs, ressources, déploiement, remote writes et toute action hors allowlist ; aucune délégation récursive sans accord |
| Budget | Durée active/écoulée, concurrence, nombre d'itérations/appels, modèle, tokens/coût/quota observable ; métrique absente non assimilée à plafond dur |
| Acceptation | Résultats attendus, oracle et cas d'échec, niveau de preuve requis ; définition d'un résultat insuffisant admis |
| Quality gates | Contrat puis diff ciblé, liens/whitespace si documentaire, tests du différentiel si code autorisé, revue humaine, aucun acquis rejoué sans motif |
| Preuves | SHA initial/final si commit autorisé, diff/fichiers, commandes/résultats/dates, sources/versions, mesures/inconnus, limites et absence d'action interdite |
| Arrêt | Budget atteint, preuve suffisante, erreur de permissions/coût, divergence base, conflits, donnée privée, dépendance absente ; stop avant extension et checkpoint |
| Reprise | Mission/version/base, état du diff, résultat des gates, reste à faire et budgets restants ; relire état/permissions actuels ; pas de relance automatique |
| Validation humaine | Autorité exacte de lancement, revue d'intégration, décisions métier/architecture, staging/commit/push/merge/déploiement séparés selon politique |

Un résultat d'agent est une proposition vérifiable, pas une autorisation. Le pilote
réconcilie les preuves et garde les fichiers communs. Un arrêt ne doit pas abandonner
un processus en écriture ; comportement interruption/nettoyage à tester dans le
futur PoC isolé, sans supprimer du travail existant.

## 4. Premier scénario expérimental proposé : préparation des preuves B

**Hors A ; validation spécifique nécessaire avant lancement.** Scénario utile même
sans orchestrateur : examiner un dossier figé de métriques **entièrement synthétiques**
et le schéma public pour produire une note de capacité et une note de conservation.
Aucune base réelle, aucun connecteur financier, aucune mesure distante déléguée.
Ne pas fabriquer une nouvelle suite de dimensionnement pour remplacer V2.0E.

- Entrées à préparer dans une tranche B approuvée : commit propre explicite,
  table de mesures synthétiques avec unités/périodes, schéma/contrat de cotations,
  résultats de référence arithmétiques indépendants et politique de conservation.
- Deux tâches naturellement indépendantes : **capacité** (unités, calendrier,
  réserves, projections et inconnus) et **conservation** (observations/reçus,
  références, snapshot/historique, rejeu et risques). Pas de contrôle redondant de
  code acquis, pas de sous-agent par table.
- Référence : même propriétaire/pilote coordonne deux sessions manuelles séparées,
  sorties `capacity-note.md` et `retention-note.md` dans worktrees autorisés.
- Variante : Codex natif, pilote et au plus deux lecteurs délégués ; sorties en
  conversation, seul le pilote écrit la synthèse. Si fichiers requis, ownership
  distinct et worktrees vérifiés ; pas de partage concurrent d'un fichier commun.
- Fichiers exclus : tout `src/`, `collector/`, `migrations/`, configuration réelle,
  `.github/`, secrets, dumps et données financières ; seules notes expérimentales
  approuvées modifiables. Lectures du schéma public permises.
- Un seul comparatif initial proposé, avec deux variantes synthétiques équivalentes
  et ordre consigné pour limiter l'apprentissage ; pas de conclusion causale robuste
  sur cet échantillon. Au plus un second essai si résultat réellement indécidable
  et budget disponible ; pas de répétition automatique pour obtenir un gain.
- Budget **proposé** par variante : 45 min écoulées, 20 min actives par lecteur,
  15 min de coordination/revue, une passe puis une correction ; chevauchement
  possible, ne pas additionner ces durées comme durée réelle. Aucun achat ou
  appel API nouveau ; modèle/enveloppe de quota et seuil d'arrêt tokens à renseigner
  avant accord. Sans compteur fiable, déclarer la limite de mesure et décider
  si une comparaison uniquement temps/qualité vaut l'essai, jamais coût « zéro ».
- Arrêt sur incohérence d'unité non résolue, accès inattendu, besoin d'action distante,
  budget atteint ou preuve suffisante. Checkpoint : notes, diff, sources, incertitudes,
  temps/usage observables ; aucune branche supprimée ni intégration automatique.
- Acceptation : retrouver formules/réserves de référence, tous invariants critiques,
  aucune confusion mesuré/projeté ni de permission ; résultat révisable par le
  propriétaire. Validation humaine obligatoire même si les deux variantes convergent.

### Mesures et règle de choix

Feuille de relevé privée/expurgée : variante, entrée/version/modèle/authentification,
début/fin UTC, minutes actives par participant, attente, coordination, intégration,
nombre d'appels/outils, tokens entrée/cache/sortie s'ils disponibles, quota avant/après,
tarif/coût attribuable, collisions et corrections, reprises et contexte perdu,
défauts critiques/non critiques, fidélité des sources, effort de maintenance.
Temps écoulé et somme du travail actif sont deux mesures différentes ; relance et
relecture font partie du coût. Aucune valeur n'a été mesurée pendant A.

Conserver le natif seulement si qualité au moins égale et effort total/coordination
meilleurs sur les données observées, sans coût ou complexité disproportionnés ;
sinon garder manuel. Un essai ne suffit pas à généraliser. Si le besoin non couvert
est suivi durable/reprise, envisager d'abord un petit pilote CLI JSONL puis SDK sous
autorisation séparée, avec état minimal et tests d'interruption ; aucun framework
spécifique justifié actuellement.

## 5. Complément transversal — Pull Requests et review indépendante

État du complément initial, avant la décision `main-protection` : pour les règles
effectives et le parcours obligatoire de contribution, la section 6 ci-dessous prévaut.

**Propositions pour validation de A ; ne bloque pas B1.** Aucun reviewer lancé,
PR distante créée, réglage GitHub modifié ou commit effectué pour cette étude.
Le propriétaire autorise séparément chaque future publication, review distante et
intégration. La validation humaine reste indépendante du verdict IA ; une review
sans findings ne constitue ni preuve d'absence de défaut ni approbation financière.

### Existant et capacités qualifiées documentairement

| Source inspectée le 6 décembre 2026 | Fait / conséquence | Non acquis |
| --- | --- | --- |
| [Politique VCS](../../../memory/vcs.md), [contribution AIDD](../../../CONTRIBUTING.md) | Conventional Commits ; autorisations Git séparées ; PR déjà demandée pour changer le comportement IA du projet | Pas de convention générale de branches ni processus PR universel déjà adopté ; pas de template PR/CODEOWNERS trouvé dans les chemins versionnés inspectés |
| Skill AIDD `05-review`, prepare/finalize et références report-contract/review-rubric inspectés | Review statique code/fonctionnel/pertinence ; rounds ajoutés à `review.md` dans le dossier du lot ; verdicts approve/changes-requested/blocked | Pas un reviewer indépendant automatiquement, pas un contrôle GitHub. Un critère non vérifié au runtime n'est pas nécessairement bloquant selon sa rubrique : la preuve de test reste un gate distinct du pilote |
| CLI 0.174.0, `codex review --help`, `codex exec review --help` | Cibles exposées : `--base`, `--commit`, `--uncommitted` ; seconde interface expose modèle et JSON/schéma | Aides seules, aucune review exécutée. Une base mobile peut changer le périmètre : enregistrer SHA base/head/diff ; vérifier l'isolation et les permissions, pas supposer que le mot review garantit lecture seule |
| [Codex sur GitHub](https://learn.chatgpt.com/docs/third-party/github.md) | Review sur demande `@codex review` ou activation automatique après connexion/réglages ; suit AGENTS ; documentation indique findings P0/P1 | Intégration/éligibilité non vérifiées ici ; absence de commentaire ne signifie pas absence de défaut plus faible ; aucune activation proposée par défaut |
| [CI MCP existante](../../../../.github/workflows/mcp-security-validation.yml) | `pull_request` cible `integration/v2.1`, push branches historiques ; contents:read, checkout sans credentials persistants et commandes ciblées | Aucune couverture PR vers main démontrée par ce fichier ; CI verte ancienne non réutilisable comme résultat d'un nouveau SHA |
| [CI V2](../../../../.github/workflows/v2-integration-validation.yml) et workflows collecteur/monitor | CI V2 push sur `integration/v2.0` ; collecteur/monitor dispatch-only avec gardes main | Aucun gate PR main général identifié dans les quatre workflows ; ne jamais utiliser une collecte réelle comme test PR |

Aucun inventaire distant des règles effectives n'a été demandé à GitHub dans ce
complément : protections classiques/rulesets, statut actif/évaluation, bypass,
approbateurs, checks requis et auto-merge restent **à vérifier**, pas absents par
déduction du code local. Une future lecture officielle settings/API, sans mutation,
devra précéder toute proposition de configuration. Ne pas créer de PR pour les tester.

### Progression proposée et responsabilités

1. **PR avec validation humaine.** Une mission cohérente par branche/worktree
   autorisés ; PR brouillon pour présenter le différentiel, puis prête quand preuves
   présentes. Le développeur corrige ; le pilote rassemble le dossier ; le propriétaire
   examine le candidat final et décide. Ne pas découper artificiellement en une PR
   par agent. B1 documentaire peut garder sa coordination actuelle jusqu'à autorisation.
2. **Review IA indépendante supervisée.** Une session distincte reçoit spécification,
   critères, contexte public nécessaire et candidat figé, sans récit justificatif du
   développeur ni oracle caché. Lecture seule, aucune correction du candidat ; findings
   sourcés puis arbitrage humain. Même modèle possible ; indépendance de contexte ne
   garantit pas indépendance des erreurs. Autoreview conservée comme référence.
3. **Délégation native développeur/reviewer.** Un seul reviewer au départ ; mandat,
   accès et sortie distincts, pas de sous-délégation automatique. Figer le diff avant
   review ; contexte ou fichiers partagés exposés comme limite. Les tests autorisés
   sont produits par le développeur/harnais et vérifiés par le pilote ; une review
   statique AIDD ne doit pas être présentée comme une exécution indépendante de tests.
4. **Automatisation conditionnelle.** Si les mesures le justifient, CLI/SDK pour
   soumettre le candidat figé et récupérer des findings structurés ; AIDD porte le
   contrat/rapport, Actions peut porter des contrôles synthétiques séparés. Pas de
   boucle corrective infinie, d'auto-approve ni de merge automatique sur main.

Traçabilité minimale proposée dans la PR : spécification/critères → mission/version →
base/head commits → commandes et résultats de tests sélectionnés → round de review
(auteur/session/modèle, SHA et périmètre) → réponse à chaque finding → décision
humaine → SHA intégré et correspondance avec le candidat examiné. Pour un squash,
conserver le lien PR/commits et vérifier l'équivalence du diff ; nouveau correctif,
nouvelle base ou résolution de conflit impose revue du différentiel et nouveaux
contrôles affectés avant décision. Pas de recyclage d'un verdict sur un autre SHA.
Format PR : problème/résultat, périmètre, liens mission/spec, validation et limites,
findings/résolutions, décision ; utiliser un template existant s'il apparaît ensuite.

### Protections GitHub proposées, jamais activées ici

[Protections](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)
et [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
sont documentés pour dépôts publics sur GitHub Free ; éligibilité ne prouve pas
configuration. Cible à examiner : PR avant main, checks requis aux noms non ambigus,
conversations résolues, réexamen des nouveaux commits/approbations obsolètes, pas de
force-push/suppression et aucun bypass d'agent. Vérifier également l'identité/app
autorisée à produire un check, pas seulement son nom. Choisir les checks après avoir
défini une CI qui tourne effectivement pour la cible ; pas de gate requis orphelin.
Un résultat skipped/neutral peut satisfaire certains mécanismes GitHub : vérifier
que les cas pertinents ont réellement été exécutés, selon le RETEX V2.1.

**Limite mono-propriétaire :** [GitHub interdit l'approbation de sa propre PR](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request).
Le propriétaire validant une contribution d'agent publiée sous son propre compte
ne fournit donc pas une seconde approbation GitHub. Distinguer séparation des rôles
et seconde personne indépendante. Si cette dernière est exigée, identifier un autre
humain habilité ; sinon définir explicitement une procédure propriétaire compatible
avant configuration, sans simuler un approbateur humain par un bot ni contourner
un gate existant. Ce point n'empêche pas B1 documentaire.

### Permissions, coûts et automatisation future

- Local : repository public/synthétique, contexte et outils bornés ; aucune connexion
  MCP financière, donnée de production ou credential supplémentaire au reviewer.
- GitHub natif : connexion dépôt et accès aux réglages nécessaires ; droits effectifs
  et quota Code Review à vérifier. [Tarification Codex](https://learn.chatgpt.com/docs/pricing)
  distingue reviews GitHub et enveloppe générale des reviews locales ; API-key seule
  n'inclut pas les fonctionnalités cloud GitHub. Aucun coût nul présumé.
- [Codex Action officielle](https://learn.chatgpt.com/docs/github-action.md) : voie
  documentée CLI/CI avec clé API dans l'exemple, sandbox et sorties ; non installée.
  Qualifier version épinglée, facturation API, runner, stockage/rétention et secrets.
  Génération read-only sans droit de publication ; si publication autorisée plus
  tard, job séparé aux permissions minimales appropriées, sans droit de merge ni
  d'approbation automatique. Le workflow actuel n'accorde pas cette publication.
- [Sécurité Actions](https://docs.github.com/en/actions/reference/security/secure-use) :
  diff, commentaires et messages de commit sont non fiables ; aucun checkout/code PR
  non fiable dans un contexte privilégié `pull_request_target`/`workflow_run`.
  Ne pas transmettre de secret à un programme de la PR ; simples instructions de
  prompt ou sandbox read-only ne suffisent pas à protéger tous les secrets du runner.
- Pas de nouveau fournisseur IA pour diversifier la review. Un autre modèle déjà
  disponible et autorisé peut être comparé ; changement de fournisseur exige
  qualification et autorisation spécifiques. Pas de nouvelle identité GitHub ou
  credential pour contourner l'auto-approbation interdite.

### Expérience comparative proposée : défauts connus

Expérience **supplémentaire facultative**, isolée, sans PR distante et indépendante
de la mesure B1. Aucun changement synthétique créé ni review exécutée pendant A.
Réutiliser un harnais existant s'il satisfait le besoin ; sinon préparation locale
à autoriser séparément, sans toucher au code financier ni aux workflows actifs.

- Corpus proposé : quatre petits changements synthétiques, six défauts connus au
  total et un changement entièrement correct parmi les quatre. Familles : frontière
  de permission, idempotence/conflit, decimal/unité, timestamp/ordre, compatibilité
  de contrat et sélection réelle de cas CI. Conserver spécification, diff et oracle
  indépendants ; chaque défaut doit avoir scénario observable et correction attendue.
- Variante A : auteur relit dans son contexte de développement ; variante B :
  reviewer indépendant, même modèle, session fraîche ; C facultative : modèle
  différent déjà autorisé, même contexte de review. Donner même budget de review,
  consigner le contexte supplémentaire de A, éviter d'imputer ce facteur au seul modèle.
- Oracle des défauts caché aux reviewers, pas les exigences. Figer chaque candidat
  avant reviews ; aucune correction entre variantes. Rapports scellés séparément,
  puis arbitrage humain avec oracle. Si un reviewer connaît la génération/injection
  des défauts, consigner la contamination et ne pas qualifier cette passe d'aveugle.
- Budget proposé : 4 candidats × 2 variantes = 8 reviews, 12 avec C ; une passe,
  10 min maximum par review, au plus une itération de correction par candidat après
  comparaison. Plafond tokens/monétaire et modèle à renseigner avant autorisation ;
  pas d'appel API acheté ici. Aucun second reviewer systématique en production.
- Comptage : TP = défaut connu identifié avec scénario valide ; FN = défaut connu
  manqué ; FP = finding invalidé ; dédupliquer findings par défaut et gravité.
  Recall `TP/(TP+FN)`, précision `TP/(TP+FP)`, ratio non calculable si dénominateur
  nul. Finding valide hors oracle : l'arbitrer et réviser l'oracle, pas le compter FP
  automatiquement. Rapporter détails par cas, pas de généralisation statistique.
- Relever aussi temps de validation humaine, corrections/itérations, tokens entrée/
  cache/sortie, quota et coût observable, latence, désaccords, violations de périmètre
  et régressions introduites. Vérifier les corrections sur l'oracle et les contrôles
  synthétiques approuvés ; test non exécuté = non vérifié, jamais « passé ».
- Gate expérimental proposé : aucune permission violée, défaut critique connu jamais
  accepté à tort, aucun correctif retenu sans validation humaine ni preuve requise.
  Retenir l'indépendance si détection critique au moins égale et gain de détection ou
  de temps humain observé, à coût acceptable ; sinon rester au palier précédent.
  Un échec produit une limite, pas une multiplication de reviewers pour forcer le succès.

**Sortie attendue pour validation finale A :** adopter ou amender le workflow PR et
les rôles, réserver l'expérience facultative, puis vérifier les réglages effectifs
avant toute activation. B1 demeure la prochaine mission prioritaire ; aucune de
ces propositions ne lui ajoute une obligation d'agent, de PR distante ou de CI nouvelle.

## 6. Décision courante — main-protection et première PR documentaire

### Configuration acquise et portée de la preuve

Le propriétaire a créé/activé le Ruleset `main-protection` **ID 28865638** et rapporte
sa configuration vérifiée via API GitHub le 6 décembre 2026. Aucune API distante
relue pendant cette mise à jour. [Politique VCS courante](../../../memory/vcs.md).

| Règle effective rapportée | Valeur |
| --- | --- |
| Cible / état | Branche par défaut `main` / actif |
| Suppression / force push | Interdits |
| PR / résolution des conversations | Obligatoires |
| Approbations requises / bypass | 0 / aucun |
| Méthodes autorisées | Merge, Squash, Rebase |
| Contrôles CI requis | Différés |

**Toute contribution à main, documentation comprise, passe par branche et PR.**
La décision humaine finale reste obligatoire sur le candidat final. Zéro approbation
requise rend possible le processus mono-propriétaire, sans prétendre fournir une
seconde personne indépendante. Une review IA reste consultative ; elle n'autorise
ni merge ni modification des protections. Les expériences comparatives demeurent
facultatives et sans lien bloquant avec B1. Les anciennes possibilités de push direct
et les inconnues de la section 5 ne décrivent plus cette gouvernance.

Extension du contrat de mission : indiquer branche source/cible, base/head SHA,
autorités séparées de commit/push/création PR/merge, conversations traitées, décision
humaine datée et méthode d'intégration choisie parmi celles permises. Vérifier
l'équivalence du candidat validé au moment du merge ; tout nouveau changement,
conflit ou déplacement pertinent de la base impose réexamen des preuves affectées.
Un refus de règle arrête la tentative ; ne pas changer identité ou configuration.

### Proposition CI — préparation uniquement, pas de modification YAML ni de test

Réutiliser les contrôles acquis, pas une nouvelle campagne générale :

| Élément actuel | Adaptation proposée pour une mission CI séparément autorisée |
| --- | --- |
| `mcp-security-validation.yml` : PR vers `integration/v2.1` seulement | Ajouter `main` aux cibles PR, conserver l'historique utile sans dupliquer les exécutions push/PR sur les branches de travail ; noms de jobs stables et non ambigus |
| `tests/mcp-security-ci.test.mjs` verrouille exactement les triggers/permissions/commandes | Adapter le contrat attendu dans le même changement que le workflow ; conserver les garanties read-only, SHA des Actions, absence de secrets et sélection B/C/SDK ; aucun assouplissement générique pour faire passer le test |
| `v2-integration-validation.yml` : push et gardes `github.ref == refs/heads/integration/v2.0` | Définir les chemins/cas réellement nécessaires aux futurs lots ; ne pas seulement ajouter un trigger PR en laissant les jobs ignorés. Sur PR, distinguer base cible, head et ref de merge ; valider sur le candidat réellement testé |
| Documentation/instructions seules | Contrôle documentaire sans installation applicative : liens/ancres modifiés, marqueurs mémoire, whitespace et portée ; vérifier AGENTS/instructions humainement. Aucun script CI documentaire existant revendiqué ; son éventuelle création est hors cette mission |
| Changements de code/contrat, tests, dépendances ou workflows | Typecheck et cas existants pertinents, commande et résultats par fichier attestés ; `.github`, tests et lockfiles ne doivent pas être classés « documentation seule » |
| Collecteur/monitor de production | Garder dispatch-only et gardes main ; aucun secret, appel fournisseur, accès financier, déploiement ou collecte réelle dans une PR |

Déclencher la validation sur les PR ciblant main (ouverture, nouveaux commits,
réouverture ; réévaluation si cible modifiée), avec annulation bornée par PR pour
éviter doublons et mélange de candidats. Garder `contents:read`, checkout sans
credentials persistants, Actions épinglées, timeouts et fixtures synthétiques.
Pas de `pull_request_target` privilégié, publication par bot, review IA automatique
ou secret API ajouté. Les installations éventuelles sur runner font partie du futur
changement CI autorisé ; aucune installation locale ou distante n'a lieu ici.

Proposer un résultat global stable, par exemple `pr-validation`, exécuté sur chaque
PR main : il contrôle les jobs applicables, échec/annulation devant bloquer son succès.
Prévoir son exécution même après échec d'une dépendance (`always()` avec `needs`),
sans convertir l'échec, l'annulation ou l'absence d'une preuve attendue en succès.
Une branche « documentation seulement » doit produire sa preuve, pas un succès vide.
Ne pas filtrer tout un workflow destiné à devenir obligatoire par chemins ou message
`[skip ci]` : un check attendu absent peut rester Pending. Un job sauté n'atteste
aucun test. Pour les sources d'instructions et la classification des chemins, prendre
la politique de référence approuvée ; traiter le contenu de la PR comme non fiable.

Sources officielles consultées le 6 décembre :
[événement PR et ref testée](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request),
[checks requis et workflows ignorés](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).
Le premier décrit la ref de merge PR et le filtrage sur la branche cible ; contrôler
le checkout effectif plutôt que confondre SHA head et SHA testé. L'activation des
checks requis est une décision ultérieure : observer auparavant succès, échec et
documentation seule sur une PR main autorisée, vérifier sélection/noms/producteur,
puis faire valider la liste exacte. Aucun changement de Ruleset dans cette mission.
Cette adaptation n'est pas un préalable à B1 ni à la première PR documentaire.

### Première PR documentaire proposée, sans exécution

État de départ constaté : `main`, HEAD `e95f5c923cb61138059a58512fc102117fcf4cd1`,
arbre/index propres avant cette mise à jour, un seul worktree. Les modifications
documentaires en cours restent locales ; pas de commit sur main.

1. Après accord pour la branche, créer `docs/main-protection-governance` au commit
   courant en conservant les modifications. Si l'état change, inspecter et préserver
   le travail existant ; pas de reset/stash forcé. Aucun worktree supplémentaire requis.
2. Relire le diff exact : AGENTS, trois mémoires concernées, cadrage et orchestration.
   Contrôler liens/ancres, marqueurs, whitespace et confidentialité ; aucun changement
   YAML, test, production ou donnée financière. Réutiliser les preuves inchangées.
3. Après autorisation de commit, utiliser le skill local `git-commit`, stage explicite
   et revue de l'index. Message proposé :
   `docs(aidd): record protected-main contribution policy`.
4. Après autorisation de push, publier **la branche de travail**, jamais main ; sans
   force push. Vérifier la base distante par lecture officielle autorisée avant PR,
   sans merge/rebase automatique en cas d'écart. Le push peut déclencher une CI
   existante : vérifier son périmètre, pas de workflow_dispatch manuel.
5. Après autorisation de création de PR, ouvrir vers main avec titre, décision
   propriétaire, périmètre, SHA, contrôles et limites ; mentionner CI obligatoire
   différée et absence de modification des workflows. Pas de review Codex distante
   ou sous-agent lancé automatiquement. PR brouillon si validation encore attendue.
6. Le propriétaire relit le candidat final, traite les conversations, puis consigne
   sa validation humaine datée sur le SHA. Aucune approbation indépendante fictive ;
   une modification après validation impose un nouvel examen du différentiel.
7. Merge seulement après autorisation explicite, par une méthode permise ; pas
   d'auto-merge/bypass. Relever SHA intégré et lien PR, vérifier l'équivalence et l'état
   final ; suppression de branche ou synchronisation locale non implicitement autorisées.

Cette procédure est prête à validation. Elle ne crée aucune branche, PR ou identité
et n'engage ni CI nouvelle, ni expérience agentique, ni B1.

## 7. RETEX acquis — première PR documentaire

Clôture de A explicitement validée par le propriétaire le 6 décembre 2026.
Cette section capitalise les opérations déjà achevées ; aucune vérification distante
ou campagne n'est répétée pour la rédiger.

| Étape démontrée | Preuve et portée |
| --- | --- |
| Protection effective de main | Ruleset `main-protection` 28865638 lu via API avant/après intégration : actif, cible branche par défaut, pas de suppression/force push/bypass, PR et conversations résolues, 0 approbation requise, CI obligatoire différée |
| Contribution isolée | Branche `docs/main-protection-governance` créée sur `e95f5c923cb61138059a58512fc102117fcf4cd1`, six fichiers préservés, commit `49beded9628b4884984256b15671c17835fef7fb`, push de cette seule branche, [PR #1](https://github.com/damienSavoldelli/pea-tracker/pull/1) |
| Revue et décision humaine | Revue documentaire externe favorable dans ChatGPT rapportée par le propriétaire ; validation explicite liée au candidat et à la base, [consignée dans la PR](https://github.com/damienSavoldelli/pea-tracker/pull/1#issuecomment-7457527095) ; aucune seconde approbation GitHub indépendante revendiquée |
| Préconditions et intégration | PR ouverte, SHA conformes, mergeable=true/clean, aucun fil de review ; squash explicitement autorisé et protégé par contrôle du SHA head, sans auto-merge ni contournement |
| Équivalence du contenu | Squash `1a7c8e213bba5b677051ab92faa22d57b334603f`, parent = base examinée ; arbre identique au candidat : `8307734bc172d7fa5d856227eb9b24f334bb660d` ; diff candidat/intégré vide |
| Nettoyage | Main local synchronisé par fast-forward, arbre/index propres, un worktree ; suppression distante vérifiée puis suppression locale conditionnée au SHA attendu ; aucune option de force, autres références conservées |

**Incident borné :** la suppression de la ref locale a échoué avec
`Operation not permitted` lors de la création du verrou Git dans la sandbox.
Après preuve d'équivalence et absence de travail non intégré, l'escalade requise
a permis `git update-ref -d refs/heads/docs/main-protection-governance` avec l'ancien
SHA complet attendu `49beded9628b4884984256b15671c17835fef7fb`. Ce contrôle compare
la ref avant suppression ; aucune utilisation de `-D`, aucun changement de permissions
ou de Ruleset. Un squash ne rend pas nécessairement le commit source ancêtre de main :
la preuve de contenu est distincte du test d'ascendance. Ce cas ne vaut pas autorisation
générale d'effacer des refs ; revue, autorisation et ancien SHA restent nécessaires.

**Démontré :** workflow documentaire supervisé branche/PR, revue externe rapportée,
validation humaine exacte, squash avec contrôle du candidat, équivalence et nettoyage.
**Non démontré :** reviewer agentique indépendant, délégation native,
orchestration programmatique, CI obligatoire et gains quantitatifs. La reprise AIDD
reste une observation qualitative. Aucun test applicatif redondant, accès D1,
déploiement ou nouvelle permission financière pendant ce cycle.

Les inconnues techniques sont transmises à B1/C et aux expérimentations ultérieures.
La prochaine session B1 suit le [handoff](plan.md#handoff-vers-une-nouvelle-session-b1)
et storage.md ; aucun lancement B1 ni nouveau framework n'est autorisé par cette clôture.
