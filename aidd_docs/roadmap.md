# PEA Tracker — Roadmap & vision

## Décisions courantes — 20 décembre 2026

**B1 clos ; orientation Turso/libSQL validée par le propriétaire le 20 décembre.**
[Résultats acquis, réserves et plan B2](tasks/2026_12/2026_12_20_v2_2b-migration/plan.md).
B2 est préparé, non démarré ; le candidat documentaire reste à valider avant intégration.
D1 reste en production jusqu'à B2.5. La rétention reste distincte du moteur et doit
être traitée avant extension de collecte ; aucune double écriture permanente.

| Étape | Dépendance / résultat attendu |
| --- | --- |
| B2.1 | Qualification des neuf migrations SQL à partir de la compatibilité déjà examinée |
| B2.2 | Après B2.1 : développement des adaptateurs libSQL pour les sept dépôts |
| B2.3 | Après B2.2 : validation métier, concurrence, transactions, sécurité et idempotence |
| B2.4 | Après B2.3 : préparation migration, sauvegarde, comparaison et retour arrière |
| B2.5 | Après B2.4 et autorisation explicite : migration réelle et validation de bascule |
| C et suivants | Développement sur Turso après validation de la bascule |

Préparer Codex natif avec AIDD : un orchestrateur et deux spécialistes simultanés
au maximum, missions indépendantes, worktrees développeurs isolés, aucune délégation
récursive, revue indépendante d'un candidat identifié et validation humaine finale.
SDLC 01/02 ont confirmé la délégation parallèle/séquentielle synthétique ; les deux
reviewers ont trouvé les six défauts connus, sans supériorité démontrée de la revue
indépendante. L'isolation effective par worktrees reste à démontrer. Mesurer quotas,
temps, interventions humaines et résultats ; réutiliser les tests acquis.
Cette préparation n'autorise ni exécution B2, ni agent, ni nouveau PoC.

## Décisions antérieures — 6 décembre 2026

V2.1 source publiée le 30 novembre, Worker financier déployé le 6 décembre ;
lectures nominales et refus anonyme validés, visibilité des nouvelles descriptions
sur client frais encore non observée dans cette session malgré l'actualisation
ChatGPT confirmée par le propriétaire. [Preuves et limites](releases/v2.1.0-validation.md).
Les sections datées ci-dessous conservent leurs décisions et états historiques.

**Clôture V2.2-A validée explicitement par le propriétaire le 6 décembre 2026.**
Le [cadrage et handoff B1](tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md)
réutilisent les preuves acquises. La PR de gouvernance [#1](https://github.com/damienSavoldelli/pea-tracker/pull/1)
est intégrée par squash au commit `1a7c8e213bba5b677051ab92faa22d57b334603f`.
B1 stockage/rétention est le prochain chantier, non engagé ; son lancement et ses
lectures distantes nécessitent une mission autorisée. Reviewer agentique indépendant,
délégation native, orchestration programmatique et CI obligatoire restent à expérimenter
ou différés. Les anciens « futur lot A » décrivent le cadrage antérieur à sa clôture.

| Version | Périmètre courant | Décision |
| --- | --- | --- |
| V2.1 | MCP Security & Hardening | Source publiée et Worker déployé ; limite de catalogue client explicite ; F1 différé, non développé/testé |
| V2.2 | Market Data, Technical Analytics, AI Skills & Orchestration | A et B1 clos ; orientation Turso validée le 20 décembre ; B2 préparé, non démarré ; C–G3 conditionnels ; publication publique sous la licence actuelle |
| V2.3 | Trading Lab, journal, simulations et workflows agentiques conditionnels | Complément isolé du PEA réel ; aucune opération fictive dans le PEA |
| V2.4 | Analyses avancées, statistiques, recherche documentaire, orchestration enrichie et interface éventuelle | Périmètre futur conditionnel |

### Stratégie produit séparée, sans engagement commercial

L'étude **PEA Tracker — Product Strategy & Market Research** est anticipée avant
V2.2 dans un chantier ChatGPT distinct. Comparer édition Pro, stratégie hybride et
poursuite publique comme vitrine professionnelle. Aucune édition commerciale
n'est décidée ; aucun second dépôt, multi-tenant ou développement commercial engagé.
Ne pas attendre une étude exhaustive pour avancer V2.2. Les anciennes mentions
de faisabilité commerciale en V2.3 sont remplacées par ce séquencement.

### Fournisseurs et stockage — décisions propriétaire, sans nouvelle étude

- Yahoo Finance reste principal ; EODHD reste en observation, preuves existantes réutilisées.
- Euronext Web Services : réservé aux clients institutionnels selon la réponse
  écrite Data Solutions Team à la demande du 21 novembre, rapportée par le
  propriétaire ; piste écartée pour le projet personnel. Pas de nouvelle vérification distante.
- Euronext MiFID II Delayed Trade Data : offre distincte, faisabilité conditionnelle,
  aucun PoC effectué. Message de suivi droits/automatisation/stockage/REST-MCP
  préparé ; envoi et réponse non confirmés.
- Alpha Vantage, Twelve Data et Finnhub sont prioritaires à qualifier ; Morningstar
  reste une piste d'enrichissement. Tiingo et Stooq sont secondaires ; les autres
  fournisseurs professionnels relèvent de la veille et de l'étude commerciale.
- Réutiliser les campagnes et preuves existantes, sans les rejouer par défaut.
  Avant intégration, qualifier couverture, quotas, coûts, droits d'usage et de stockage,
  fraîcheur et sémantique. Gratuité technique ne signifie pas droits commerciaux.
- Étudier en premier la rétention intraday glissante, les clôtures quotidiennes
  longue durée et OHLCV à la demande, stratégie hybride déjà prévue pour V2.2.
  Aucun stockage hybride, purge, fournisseur ou collecte supplémentaire mis en œuvre ici.
- Conserver les études futures de skills métier, évaluations IA et workflows Trading Lab.

### Capitalisation éditoriale — décisions propriétaire

1. DEV.to n°1, publié le 1er décembre 2026 : **From API-First to MCP: Designing an
   AI-Connected Application** (publication rapportée par le propriétaire).
2. À préparer : **Beyond OAuth: Securing an MCP-Connected Financial Application
   with the OWASP MCP Top 10** — V2.0/V2.1, arbitrages, preuves et risques résiduels.
3. À préparer : **Beyond Vibe Coding: Building Software with AI Agents,
   Specifications and Evidence** — orchestration supervisée, worktrees,
   spécifications, contexte, harness, qualité, preuves et maîtrise des coûts.

Aucun article consacré exclusivement à V2.0 ni nouveau guide pédagogique complet
prévu. Aucun article rédigé dans cette livraison. [RETEX et reprise Codex](tasks/2026_11/2026_11_27_v2_1a-mcp-security/retex.md).


## Livraison source V2.1.0 — 30 novembre 2026

V2.0.1 livré (`7dbb429`) intégré ; guide et documentations des deux versions conservés.
CI finale `46489185195` : 15/15 dont B 3/C 6 et typecheck. Livraison source V2.1.0,
F1 différé non bloquant. Worker financier non déployé : activation des nouvelles
descriptions MCP soumise à une autorisation distincte. Les états d'attente ci-dessous
sont historiques. [Preuve finale](releases/v2.1.0-validation.md).

## Séquencement historique — décision du 27 novembre 2026

| Version | Périmètre | État |
| --- | --- | --- |
| V2.0 | Fondations multi-portefeuille / multi-provider | Livrée, tag v2.0.0 ; preuves historiques conservées |
| V2.1 | MCP Security & Hardening — OWASP MCP Top 10 | E committé/poussé, CI B/C corrigée réussie ; attente de livraison après V2.0.1 ; F1 différé |
| V2.2 | OHLCV, watchlists, indicateurs et optimisation des données | Prévue |
| V2.3 | Trading Lab et faisabilité commerciale | Étude future ; aucune offre engagée |
| V2.4 | Analyses avancées, interface éventuelle, décision conditionnelle édition Pro | Conditionnelle ; aucune édition Pro livrée |

Cette décision décale les lots futurs ; les sections datées antérieures restent des
preuves historiques, pas des autorisations actuelles. La notification d'approbation
différée en V2.3/V3 reste une décision historique séparée, sans implémentation ici.
[Cadrage A, audit et missions](tasks/2026_11/2026_11_27_v2_1a-mcp-security/plan.md).

## V2.0.0 — acceptée en production — 25 novembre 2026

Migrations distantes 0008 puis 0009 appliquées avec conservation exacte des données.
Worker V2 accepté, preuves REST/MCP confirmées par le propriétaire, écritures et
collecte nominales rétablies. Catalogue attendu : 26 outils, dont 15 lectures.
Yahoo principal, EODHD en observation, cadence 30 minutes, scheduler inchangé.
Tag v2.0.0 et release publiés le 25 novembre 2026 au commit c7cf0c5 ; aucune transaction de test.
Le premier cycle ordinaire après reprise reste à observer au prochain créneau,
la reprise ayant eu lieu hors plage quotidienne. Sauvegardes/rétention et capacité
restent sous surveillance manuelle. [Preuves et limites](releases/v2.0.0-production-validation.md).

## Sauvegarde et adoption locales qualifiées — 25 novembre 2026

L'export autorisé du snapshot D1, sa sauvegarde chiffrée et sa restauration locale
isolée sont qualifiés. Les migrations locales 0008 puis 0009 conservent les données,
projections financières, approbations et reçus. L'import nécessite de créer toutes
les tables avant les données, en conservant exactement les instructions d'origine.
Clé dans le Trousseau macOS ; dumps, base et logs temporaires supprimés. La reprise
sur un autre appareil, la copie et la clé indépendantes du Mac ainsi que les
contrôles de bascule restent ouverts. Le dimensionnement à 30 minutes tient dans
l’enveloppe initiale de 12 mois ; surveillance manuelle et décision avant saturation,
sans purge automatique ni nouveau développement à ce stade. Le propriétaire
confirme une protection Access du Worker entier ; contrôles V2 après déploiement
encore attendus. [Preuves nouvelles et limites](releases/v2.0.0-recovery-validation.md).

## V2.0.0 — licence et livraison préparées — 25 novembre 2026

Licence PolyForm Noncommercial 1.0.0 appliquée aux nouveaux changements détenus
par le projet. Les droits MIT antérieurs et les licences tierces restent valables ;
le dépôt public est source-available. L'intégration est validée, la livraison reste
à autoriser. Les preuves de sauvegarde/restauration, d'adoption réelle, de protection
Access V2 et de capacité/rétention sont encore attendues. Yahoo principal, EODHD en
observation, cadence de 30 minutes et sessions expérimentales non activées.
[Procédure et critères GO/NO-GO](releases/v2.0.0-delivery.md),
[notes anglaises préparées](releases/v2.0.0.md), [RETEX](releases/v2.0.0-retex.md).

## Intégration V2.0 — 25 novembre 2026

Separate `integration/v2.0` combines V1.1.5 and A–E locally. Registry discovery
replaces singleton registration only when present; legacy discovery and independent
browser approval remain. TypeScript and 85 distinct targeted synthetic local cases
passed. Isolated Linux Actions passed 118 TypeScript and 91 Python checks, plus
TypeScript compilation. Yahoo stays primary,
EODHD observation only, default cadence 30 minutes; no production change.
[Commands, revisions, validation limits and later rollout gates](tasks/2026_11/2026_11_25_v2-integration/evidence.md).

Référence de périmètre V1.1–V2.3, issue de `02_ROADMAP_VISION_MAJ.md` et intégrant
les arbitrages utilisateur du lot documentaire 1, le 14 novembre 2026.
Cette roadmap ne vaut ni spécification financière ni autorisation de développement.

## Statuts et preuves

- **V1.1.5, correctif déployé, 24 novembre 2026 :** découverte du seul
  portefeuille autorisé avec `list_portfolios`, compatible avec la requête et
  l'enveloppe V2.0B, métadonnées minimales sans registre ni migration. Descriptions
  MCP explicites sur `portfolio_id` versus `opening_state.id`. Bindings et runtime
  V1.1.4 conservés ; ping et contrôles anonymes MCP/navigateur réussis. Découverte
  et valorisation depuis ChatGPT hébergé confirmées par le propriétaire vers
  20 h 05 Europe/Paris, après actualisation du catalogue du connecteur, sans
  identifiant manuel ni écriture. **Incident de découvrabilité clôturé.** Après
  ajout/modification d'outils MCP, actualiser le catalogue avant la recette.
  L'intégration V2.0B devra remplacer le singleton sans double inscription ;
  voir [contrat, preuves et RETEX](releases/v1.1.5.md).

- **25 November 2026 — V2.0-E closed for bounded local delivery:** configurable
  15/30/60/120-minute cadence keeps default 30; isolated Yahoo shared-session
  sample qualified: 12 get_info, 52 HTTP attempts, 12 valid observations. Each
  round measured 15→11 HTTP attempts (26.7% aggregate reduction); five equal-time
  pairs match, one advancing-source-time pair is explicitly inconclusive.
  Observed source age about 15–17 minutes, no time regression/same-time conflict.
  Actual rounds were about 18m17s apart, not exactly 15 minutes; no deployed
  cadence benefit or latency SLA is claimed. Linux moves to global integration
  on GitHub Actions without production writes, by owner decision. Active Yahoo
  composition, 30-minute production cadence and EODHD observation remain unchanged.
  [Evidence, RETEX and remaining activation obligations](tasks/2026_11/2026_11_24_collector-finalization/retex.md).

- **24 November 2026 — V2.0-D accepted in observation; E resumed locally:** D's
  three commits end at `763d9f9`, pushed on its feature branch; 19/20 EODHD identity
  coverage, TNO excluded, 17/20 measured daily units and 500 bonus untouched.
  Yahoo remains primary; unadjusted last-trade equivalence remains unproven.
  E retains its 19+14 acquired offline checks and has a
  [finalization/cadence plan](tasks/2026_11/2026_11_24_collector-finalization/plan.md).
  Current GitHub cadence is 30 minutes, not five. Fifteen minutes is supported by
  a locally tested candidate (35 Python / 59 TypeScript checks, typecheck), default
  still 30, not activated. The 12-fetch/80-HTTP native counting harness is locally
  qualified (23 new cases); D modules are reused exactly without history merge.
  Synthetic native D1 sizing passed; the prepared 25 November Yahoo campaign
  has explicit execution authorization, but the 24 November evening preflight was
  outside session and sent no request. Actual freshness/request reduction remain
  open for E. Owner deferred Linux qualification to global V2.0 integration,
  directly via GitHub Actions without production writes; it does not block E
  closure. Local Docker qualification is abandoned. No merge, deployment
  or production change is included in this preparation.

- **24 November 2026, corrective-branch production acceptance:** the owner reported
  the first successful real nominal MCP preparation, independent browser approval,
  explicit confirmation and portfolio/journal reread after the authentication and
  native-form fixes. This closes the nominal first-write gate at owner-reported
  evidence level; production replay and negative/failure scenarios remain separate.
  No real financial values or identifiers are published. The fixes are deployed
  from `fix/v1.1-mcp-approval`; [v1.1.4](releases/v1.1.4.md) consolidates the
  corrective delivery and its limits. See the
  [dated acceptance update](releases/v1.1.0-validation.md#production-acceptance-update--24-november-2026).
  Earlier release-time pending statements below remain historical.

- **V1.1.3 patch, 23 November 2026:** explicit Access reconnection button deployed, with a cross-application logout warning. Recovery aid only; the underlying `invalid_token` cause and real approved-write acceptance remain unverified. See [release](releases/v1.1.3.md).

- **V1.1.2 patch, 23 November 2026:** unified confirmation/status presentation and absolute expiry countdown deployed; server financial controls unchanged. See [release and limits](releases/v1.1.2.md). The hosted authentication issue and real write acceptance are separate from this presentation delivery.

- **V1.1.1 patch, 23 November 2026:** confirmation GET accepts known UTM tracking parameters; responsive form deployed with unchanged financial authorization. Local evidence and minimal production availability checks are recorded in the [release](releases/v1.1.1.md). The owner's real approved MCP write/receipt/replay acceptance remains pending; no V2 development is included.

- **Développé** : capacité présente dans le code ; cela ne prouve pas son exploitation.
- **Testé localement** : preuves antérieures sur fixtures synthétiques, consignées dans les contrats/plans V1 ; aucun test relancé pour ce lot documentaire.
- **Validé en exploitation** : observations antérieures rapportées dans la reprise utilisateur ; aucune vérification distante effectuée pour ce lot.
- **Prévu** : intention de périmètre, sans engagement de livraison ni faisabilité acquise.
- **À étudier** : règles, données, intégration ou coût encore à établir avant une décision.

Les contrats V1 historiques restent inchangés. Voir l'[architecture et ses limites](INSTALL.md)
et l'[état opérationnel V1](tasks/2026_11/2026_11_14_live-quotations-read/runbook.md).

## Vision et décisions validées

**PEA Tracker reste avant tout le système de gestion et d’analyse du PEA réel.** Trading Lab est un usage complémentaire, distinct et cloisonné. Le projet est aussi un terrain d’apprentissage en architecture logicielle et solutions IA.

Stratégie validée : **option A — développement progressif**, avec **organisation 2 — V1.1 puis V2.0 à V2.3**. Livrer rapidement des capacités utiles à Trading Lab sans retarder indéfiniment les fonctions essentielles du PEA réel. Garder l’architecture hexagonale existante, éviter l’usine à gaz.

**Les fonctionnalités futures sont des intentions à confirmer, pas des capacités déjà testées.** Avant planification engageante : vérifier APIs, quotas, coût, licences, compatibilité, sécurité et stockage ; réaliser un PoC ciblé en cas d’incertitude ; décider go / conditionnel / report / abandon. Respecter les [instructions du projet](../AGENTS.md), les [conventions AIDD](GUIDELINES.md) et les frontières de sécurité d'[INSTALL.md](INSTALL.md).

## V1 — Consultation et valorisation

Objectif : consulter le PEA réel depuis ChatGPT : positions, liquidités, dernières cotations, valorisation et avertissements de fraîcheur.

État : **développé et testé localement** ; **validé en exploitation** pour les lectures réelles rapportées dans ChatGPT : catalogue, positions, PRU déclarés, liquidités, cotations horodatées et valorisation exacte, avec couverture et avertissements. Les services REST/MCP sont partagés ; chaque route REST ne dispose pas pour autant d'une preuve d'exploitation individuelle.

La V1.0.0 est publiée sur le commit `1f6ba490550e0355be65d8667e3e80b5ca98ddef`, tag annoté `v1.0.0`. L'automatisation Cloudflare → GitHub Actions a été validée avec réserves mineures le 19 novembre : 21 collectes consécutives, 20 instruments ingérés par cycle, 13 monitorings exécutés. Les incidents du matin et les limites de preuve sont conservés dans le [bilan V1 et RETEX](releases/v1.0.0-validation.md). Les anciens schedules GitHub et le workflow de diagnostic ont été supprimés ; `workflow_dispatch` et les protections sont conservés. Ne pas compromettre cette V1.

La V1.1 publiée ajoute un calendrier de place partiel : 19 affectations XPAR pour les journées entièrement fermées, sans qualification des modes continu/fixing ni des phases intraday ; ALXP reste `unknown`. Le monitoring dépend encore de GitHub et le heartbeat externe n'est pas configuré. Le contrôle de clôture à 20 h 09 Paris a été observé réussi le 20 novembre ; cette preuve ultérieure ne modifie pas le bilan historique du 19. Une limite d'appels de consultation n'établit pas un échec de collecte.

## V1.1 — Gestion quotidienne du PEA réel

**V1.1.0 publiée le 21 novembre 2026, tag `v1.1.0`, commit `c6e7dee` ; état revu le 22 novembre.** Journal EUR, achats/ventes, versements/retraits, contrepassations, frais, dividendes, coût/PRU pondéré, gains et rendement estimatif Modified Dietz sont livrés ; contrats V1 préservés. Les 18 outils MCP comprennent 11 lectures/diagnostics, six préparations et une confirmation ; l'approbation indépendante par navigateur conserve sa permission propre. Aucune transaction réelle n'a encore validé tout le parcours en production. L'état opérationnel Bourse Direct à la clôture du 20 novembre est distinct de l'ouverture historique du 13 ; les opérations intermédiaires ne sont pas reconstituées. La référence initiale de marché, séparée du PRU, conserve sa provenance courtier. Voir la [release](releases/v1.1.0.md) et les [preuves consolidées](releases/v1.1.0-validation.md).

| Bloc | Développé / testé localement | Déploiement / limite restante |
| --- | --- | --- |
| Journal, liquidités, frais, dividendes, PRU et gains | Oui, services métier exacts et isolation explicite | Déployés ; aucune nouvelle transaction de production ni historique artificiel |
| MCP financier et approbation navigateur | Oui, refus, expiration, empreinte, consommation unique et rejeu couverts | Drapeau actif, identité/audiences séparées et accès anonymes refusés ; parcours réel complet encore non validé |
| Reprise opérationnelle, migration 0007 | Oui, référence immuable et garde journal vide | Déployée, données privées comparées exactement et V1 préservée |
| Calendrier / fraîcheur | Calendrier de place distinct des profils individuels, borné 2026–2027 | 19 XPAR activés pour les fermetures connues ; modes continu/fixing non qualifiés, intraday et ALXP à `unknown` ; aucune promesse de temps réel |
| Monitoring | Cycles manquants, échecs partiels et contrôle des derniers créneaux | Clôture du 20 novembre à 20 h 09 Paris observée réussie ; heartbeat externe et alertes indépendantes/par instrument non livrés |
| Performance globale | Référence de marché Bourse Direct au 20 novembre, flux externes datés, gain EUR et Modified Dietz | Lecture confirmée par le propriétaire dans ChatGPT ; rendement de période estimatif, non annualisé, réserves de source/fraîcheur et indisponibilités explicites ; aucune histoire antérieure reconstruite |

**Livraison `v1.1.0` publiée :** le propriétaire a validé le périmètre financier, le rendement estimatif et le calendrier partiel avec les limites explicites de la [release officielle](https://github.com/damienSavoldelli/pea-tracker/releases/tag/v1.1.0). Le parcours réel d'écriture, les profils intraday/ALXP et le monitoring indépendant restent ouverts. Publication et lecture opérationnelle ne constituent pas une validation de ces éléments. Cette synchronisation documentaire n'autorise aucune nouvelle opération distante.

**Priorité métier :** disposer de calculs financiers fiables et traçables, sans sacrifier l’existant.

### Calendrier de marché et fraîcheur

- jours ouvrés, jours fériés, heures de marché ;
- distinguer fermeture normale et donnée réellement périmée ;
- règles de fraîcheur explicites.

### Transactions et liquidités

- achats, ventes, dividendes, frais ;
- versements, retraits et mouvements de liquidités ;
- historique des transactions, journal des mouvements, audit, snapshots/événements si utiles ;
- traçabilité, idempotence, règles de correction explicites.

### Capital investi, PRU et gains

- recalcul automatique du PRU, cohérence achats/ventes ;
- capital investi, plus-values latentes et réalisées, liquidités et valorisation ;
- **rendement de période Modified Dietz livré** depuis la référence du 20 novembre : gain économique rapporté au capital pondéré par le temps UTC écoulé des flux externes ; estimation non annualisée, sans double comptage des frais/dividendes, avec réserves et statuts indisponibles explicites ;
- règles métier explicites et tests de cas limites ;
- tous les calculs financiers de référence appartiennent au domaine métier PEA Tracker ; ChatGPT interprète les résultats et peut effectuer des simulations distinctes, explicitement indicatives, sans les substituer aux résultats du moteur ;
- performances périodiques, TWR/XIRR et analyses avancées réservés à V2.3.

**Conventions déjà retenues** : EUR uniquement ; montant brut explicite ; frais d'achat capitalisés, frais de vente déduits du produit ; dividendes au montant réellement encaissé ; chronologie stricte, contrepassations traçables, aucun solde négatif ni vente excédentaire ; fractions exactes et représentation à 18 décimales avec arrondi demi-pair. Le traitement historique des frais dans le PRU déclaré reste inconnu. Aucune performance ou transaction antérieure n'est reconstruite. Restent à étudier : règlement/livraison au-delà de la date d'opération actuelle, nouvelles devises/opérations, autres phases/calendriers et rendement global. Les [contrats financiers](tasks/2026_11/2026_11_19_financial-journal/contract.md) portent les règles détaillées.

### Monitoring

- cycles manquants, instruments non actualisés, erreurs fournisseur/ingestion ;
- alertes de fonctionnement réellement utiles, sans bruit.

### Préparation des versions suivantes

- rattachement UUID/propriétaire et nature réel/fictif déjà explicites dans le journal ; cela ne livre pas le multi-portefeuille V2 ;
- conserver l'isolation et les cotations mutualisées, sans inventer de registre multi-portefeuille en V1.1 ;
- si faisable et sans perturber la priorité PEA, livrer un **petit outil Trading Lab transversal** (ex. lecture historique limitée via API/MCP) ; il s’agit d’une possibilité conditionnelle, non d’un engagement.

## V2.0 — Fondations multi-portefeuille et multi-provider

**24 November 2026 — D closure accepted by owner:** observation-only increment
closed: EODHD response evidence on 19/20, TNO excluded for ISIN divergence, measured
17/20 base units and bonus 500 intact. Reuse 80 acquired + 55 complementary passing
tests; Yahoo remains primary, unadjusted `last_trade` equivalence unproven. Three
commits and branch push authorized; no main merge, tag/release, deployment or fallback.
E inspection is read-only and introduces no new development.
[Closure and publication boundary](tasks/2026_11/2026_11_21_eodhd-http/finalization.md).

**24 November 2026 — D authorized real observation:** one 16-symbol group returned
16/16, measured 16 quota units, campaign 17 including reference, no bonus/retry.
Three prior samples reused: 19/20 catalogue coverage, one ISIN conflict excluded.
Compared all 16 with stored Yahoo via read-only MCP; contextual currency/unit matches,
heterogeneous market ages and asynchronous price differences. No raw quote semantics
equivalence or production fallback admission. Bounded local observation finalization
complete; proposed commits await authority. Earlier blocked notes are checkpoints.
[Evidence, exclusions and remaining activation gates](tasks/2026_11/2026_11_21_eodhd-http/finalization.md).

**24 November 2026 — D local finalization:** isolated transport/parser/normalization/
shadow composition, exact reference qualifier, persistent local quota port/adapter
and offline replay CLI implemented with 55 new targeted cases. The prior 80 are
retained without rerun. Full qualification remains blocked on real reference,
identity/semantics and explicitly authorized metered capture. No active fallback,
financial change, merge or deployment. E owns general collector optimization,
adaptive orchestration and shared cloud persistence/monitor integration, reusing D.
[Closure preparation and integration criteria](tasks/2026_11/2026_11_21_eodhd-http/finalization.md).

**24 November 2026 — EODHD coverage preparation:** remaining private catalogue
reviewed without quote calls; 16 public name/ticker candidates, exact provider
identity still incomplete and one venue unresolved. One-attempt 17-unit capture
recipe and minimal local persistent-claim study prepared, not executed. Current
account counters and reviewed identities remain gates; the 80 acquired tests are
not rerun. [Evidence and collection command](tasks/2026_11/2026_11_21_eodhd-http/coverage-readiness.md).

**24 November 2026 — local D6 shadow mode:** pure Yahoo-first selection with gated
delayed EODHD and separate conditional closing streams; structured safe diagnostics,
source-time nonregression and equal-time conflict quarantine. Read-only Free-budget
and 20-instrument coverage proposals skip the three acquired EODHD samples; no
automatic calls or durable quota enforcement. 35 new synthetic tests pass. No active
collection change, deployment or repeat of supplier qualification.
[Implementation, planning and remaining gates](tasks/2026_11/2026_11_21_eodhd-http/shadow-selection.md).

**24 November 2026 — Free-only provider qualification:** nine captured JSON bodies
reviewed; D5 accepts the three EODHD bodies unchanged, without production admission.
Free quotas do not sustain a recurring 20-instrument intraday fallback. Keep Yahoo
primary; selective EODHD and occasional Marketstack closing checks are candidates,
with Alpha EOD conditional on full coverage and rights. No paid plan is proposed;
first design bounded shared quota accounting and shadow selection, preserving stale
and unavailable states. [Evidence, official limits and next steps](tasks/2026_11/2026_11_21_eodhd-http/captured-json-qualification.md).

**21 November 2026 — local V2.0-C delivered:** isolated EUR journal writes for
multiple real/simulated portfolios, independent real browser approval and explicit
simulated MCP confirmation. Active status is rechecked at confirmation and SQL
append; V1 proposals/hashes/receipts remain compatible. Not deployed; no automatic
trading or real production event. [Scope and 55 local checks](tasks/2026_11/2026_11_21_portfolio-writes/plan.md).
V2.0-C finalized locally at `5264794`; successor branch `feat/v2.0d-multi-provider`.
V2.0-D feasibility study completed: **conditional GO** for adaptive collection and
N-provider routing; no provider/fallback activation or yfinance replacement qualified.
Local implementation has started; V2.0-D is not deployed. [Evidence, gates and proposed slices](backlog/spikes/adaptive-multi-provider-feasibility.md).

**24 November 2026 — external PoC evidence integrated:** owner-reported tests of
23 November support EODHD delayed intraday candidacy on three public samples,
Marketstack historical closes on three, and Alpha Vantage historical close on one.
Yahoo remains primary. Full catalogue identity/coverage, entitlement/licensing,
exact response semantics, capacity and fallback qualification remain open. Reuse
the existing Python provider boundary, D2 normalization and raw D4 transport;
no active router exists and no connectivity campaign needs repeating.
[Evidence, code comparison and minimal next steps](tasks/2026_11/2026_11_21_eodhd-http/external-poc-2026-11-23.md).

**24 November 2026 — local D5 parser implemented:** bounded EODHD JSON-byte decoding
and D2 normalization bridge, with explicit caller context and 42 new synthetic tests.
No live adapter wiring or fallback activation. Next gate is review of existing
redacted responses, qualification of context/coverage/rights and bounded shadow-policy
design. [Implementation and limits](tasks/2026_11/2026_11_21_eodhd-http/response-parser.md).

**21 November 2026 — local V2.0-B delivered:** owner-scoped server resolution,
read-only active/archived portfolio consultation through separate REST v2 routes
and four new MCP reads. Existing V1/V1.1 routes and financial approval/write chain
preserved. Not deployed; C writes/approvals and D provider work remain unimplemented.
[Scope and local evidence](tasks/2026_11/2026_11_21_portfolio-reads/plan.md).

**21 November 2026 — local V2.0-A delivered:** owner-scoped registry and independent
immutable openings, additive migration and synthetic populated-journal preservation
checks. Not deployed; no multi-portfolio REST/MCP resolution or financial activation.
See [decisions and local evidence](tasks/2026_11/2026_11_21_portfolio-registry/plan.md).
Approved next slices: V2.0-B server resolution/authorization/reads; V2.0-C financial
writes/approvals; V2.0-D hybrid A+B providers, adaptive collection and controlled
fallback after a separate feasibility study. Those slices are not implemented here.

### Multi-portefeuille

- PEA réel, Trading Lab fictif et futurs portefeuilles possibles ;
- séparation stricte positions, liquidités, transactions, historiques et performances ;
- identification explicite réel/fictif ; contrôles d’accès côté API et MCP ;
- migration de données, compatibilité et tests de non-régression du PEA réel ;
- **mutualiser les données de marché** entre portefeuilles ; ne pas dupliquer inutilement les cours ;
- distinguer support de plusieurs portefeuilles et mise en œuvre d’un moteur de simulation fictive (prévue seulement si utile en V2.3).

### Multi-provider

- conserver yfinance comme source actuelle tant qu’aucun remplacement n’est validé ;
- étudier routeur de fournisseurs, principal par instrument/marché, fallback contrôlé ;
- couverture par instrument, quotas, coûts, licences, provenance, horodatages, fraîcheur, cohérence ;
- ne pas remplacer une donnée récente par une plus ancienne ;
- EODHD : candidat intraday différé sur échantillon ; Marketstack et Alpha Vantage : candidats de clôture sur les réponses observées ; Twelve Data : accès aux cotations non qualifié. Aucun secondaire activé ;
- ne pas confondre faisabilité d’intégration et droit d’utiliser/redistribuer les données.

**Go/no-go** : audit ciblé du schéma actuel et de l’isolation ; test réel d’un échantillon d’actions/ETF Euronext ; quotas, conditions contractuelles et coût acceptables.

## V2.1 — MCP Security & Hardening

Préparation historique du 30 novembre, remplacée par la livraison ci-dessus :
E poussé à `407efad`,
[CI 46483827507](https://github.com/damienSavoldelli/pea-tracker/actions/runs/46483827507)
réussie avec les six C et trois B explicitement exécutés. GO technique validé,
V2.1 en attente de livraison derrière V2.0.1. Intégration du correctif uniquement
après validation de sa référence finale ; ajouts main `9258556` à préserver.
Le bilan de préparation ci-dessous conserve les limites des premiers checkpoints.

État au 30 novembre 2026 : A cadré, B terminé, D livré pour F2/CI et inventaire,
C validé (contrats, textes non fiables, catalogue 15/26 et finalité des champs).
E consolide la [matrice OWASP](tasks/2026_11/2026_11_27_v2_1a-mcp-security/owasp-matrix.md)
et la livraison ; 15 cas ciblés et typecheck réussis sous Linux local sans réseau,
dont les six nouveaux C. Les CI vertes antérieures ne sélectionnaient pas B/C.

**F1 est différé et non bloquant par décision du propriétaire du 29 novembre** :
aucune télémétrie par outil développée/testée ; sa limite reste visible. F4 est
qualifié sans retrait de champs. Aucun changement des règles financières,
schémas, OAuth, migrations ou collecte. Aucun agent lancé automatiquement.
V2.0.1 (enregistrement d'instruments) reste un correctif indépendant ; aucune
fusion de ce développement ni du guide documentaire présent sur main.
[Rapport GO/NO-GO E](tasks/2026_11/2026_11_27_v2_1a-mcp-security/E/report.md),
[notes anglaises préparées](releases/v2.1.0.md), [procédure](releases/v2.1.0-delivery.md).
Pas de merge main, tag, release, déploiement ou nettoyage de worktree dans E.

## V2.2 — Market Data, Technical Analytics, AI Skills & Orchestration

Vision enrichie validée par le propriétaire le **6 décembre 2026**, d'après les
instructions, la roadmap et l'historique technique fournis. Le découpage A–G3
remplace l'ancien regroupement V2.2a/b ; il décrit des intentions, pas une
architecture implémentée ni une faisabilité acquise. Les lots G sont des
expérimentations dont l'intégration dépendra des résultats et de la faisabilité.
La réserve de catalogue V2.1 reste documentée, sans nouvel audit ou déploiement.

### Lots et dépendances à cadrer en A

| Lot | Périmètre | Condition ou priorité |
| --- | --- | --- |
| A | Cadrage et faisabilité | Besoins, critères de réussite, acquis réutilisables, inconnues et décisions GO / conditionnel / report / abandon |
| B | Storage & Data Retention | B1 clos ; B2.1–B2.5 vers Turso préparés ci-dessus ; rétention distincte, avant extension de collecte |
| C | Market Data Providers | Développement sur Turso après bascule validée ; qualifier les sources selon les décisions fournisseurs |
| D | OHLCV | Historiques, provenance, ajustements, cache, profondeur et granularités ; journalier prioritaire, autres granularités conditionnelles |
| E | Watchlists | Instruments non détenus, séparation des usages et mutualisation des instruments/cotations entre portefeuilles |
| F | Technical Indicators | Calculs déterministes fondés sur des données qualifiées et des historiques suffisants |
| G1 | AI Skills & Plugins | Premier skill Portfolio Review en lecture seule ; portabilité et intérêt des plugins à qualifier |
| G2 | AI Evaluation & Observability | Scénarios comparables, mesures de qualité/sécurité/coût et observabilité proportionnée |
| G3 | Programmatic Workflows & Agent Orchestration | Workflow métier avec état et contrôles ; multi-agent seulement si le bénéfice est démontré |

B étudie la rétention intraday glissante, les clôtures quotidiennes longue durée,
OHLCV à la demande et cache. Mesurer l'occupation, les autres données, les marges,
la croissance, les coûts et les contraintes de conservation. Aucune purge ni
augmentation de collecte n'est autorisée par cette vision.
D ne doit pas reconstruire des bougies exactes à partir des observations 30 minutes.
E conserve l'administration distincte des lectures et de l'ingestion, sans dupliquer
les cours. F conserve SMA/EMA, MM20/MM50/MM200, RSI, MACD, ATR et volatilité ;
variations, volumes, force relative, supports/résistances et cassures restent
conditionnés aux données disponibles. Les calculs de référence restent dans
PEA Tracker, leur interprétation dans le client IA ; REST/MCP, provenance,
fraîcheur et états incomplets font partie des contrats à définir.

### Expérimentations métier G1–G3

Capitaliser sur l'étude **Claude for Financial Advisors d'Anthropic** comme
inspiration à examiner, sans supposer de capacités, droits d'accès ou licence
transférables. Commencer par **Portfolio Review**, un skill réutilisable en lecture
seule exploitant les capacités existantes de PEA Tracker.

Étudier ensuite **Portfolio Intelligence Agent** (nom provisoire) : découverte
autonome du portefeuille autorisé → récupération des données → contrôle de qualité
et fraîcheur → analyses spécialisées selon les capacités disponibles → contrôles
déterministes → synthèse structurée et sourcée. Les analyses techniques/risque
requièrent leurs données et services qualifiés ; le premier workflow peut utiliser
les lectures existantes sans attendre les OHLCV. Aucun agent par tâche n'est imposé.

Comparer progressivement sur les mêmes scénarios et fixtures :

1. Prompt classique avec MCP.
2. Skill métier réutilisable.
3. Workflow programmatique avec état et contrôles.
4. Orchestration multi-agent, uniquement si pertinente.

Mesurer exactitude, cohérence, sécurité, provenance, latence, tokens, coût réel,
nombre d'appels MCP, gestion/reprise des erreurs et maintenabilité. Commencer sur
données synthétiques dans un environnement isolé, sans écriture financière ni
permission nouvelle. Aucun transfert de données privées à un nouveau fournisseur
sans décision spécifique. L'intégration en production n'est pas un résultat imposé.
**F1 reste différé, non développé et non testé** ; son éventuelle reprise dépendra
notamment des besoins d'observabilité démontrés, sans activation automatique par G2.

### Veille technologique, sans choix définitif

Étudier ultérieurement Anthropic Skills et Plugins, LangGraph, OpenAI Agents SDK,
PydanticAI, Google ADK, Microsoft Agent Framework, Cloudflare Agents SDK et
Workflows, A2A, Langfuse, OpenTelemetry et LiteLLM. RAG hybride seulement si un
corpus utile existe ; il ne remplace ni cotations ni calculs métier.

Comparer chaque option avec une implémentation simple sans framework. Vérifier
compatibilité TypeScript/Python/Workers et modes d'hébergement, accès API/SDK,
licences, sécurité, quotas, latence et coûts réels. Distinguer abonnements
conversationnels et API facturées ; aucun accès API gratuit n'est présumé.
Ne pas ajouter une dépendance uniquement pour l'apprentissage ou le CV.

### Sortie attendue du futur lot V2.2-A

Définir un périmètre incrémental et un graphe de dépendances, les critères
mesurables par lot, les preuves réutilisées et les seules inconnues bloquantes.
Séparer faits acquis, hypothèses et décisions conditionnelles ; dimensionner B
avant toute extension de collecte. Distinguer socle marché B–F, expérimentations
métier G1–G3 et orchestration du développement ci-dessous. Proposer des budgets
et gates proportionnés, avec alternatives simples et décisions explicites.
Aucun plan engageant, choix de framework, développement ou PoC n'est réalisé
par cette synchronisation documentaire.

## V2.3 — Trading Lab, journal, simulations et workflows agentiques conditionnels

L'étude commerciale est désormais anticipée avant V2.2 dans le chantier ChatGPT
séparé décrit ci-dessus ; elle ne bloque pas Trading Lab et ne livre pas une
édition Pro. La licence actuelle reste inchangée.

- journal de trading : hypothèse, date, entrée prévue, exécution, quantité, frais, stop, objectifs, modifications, sortie, résultat, enseignements ;
- préserver la décision initiale et l’historique des modifications (traçabilité, pas de réécriture rétrospective) ;
- **évaluer d’abord TradingView Paper Trading** comme registre officiel des transactions fictives ; ne pas dupliquer ce qui fonctionne déjà ;
- portefeuille fictif interne **optionnel**, si le besoin est démontré : capital de départ paramétrable (exemple synthétique : 1 000 €), liquidités, positions, ordres simulés, P&L réalisé/latent, exposition et drawdown ;
- séparation complète entre simulation et PEA réel ; aucune opération fictive ne doit affecter le portefeuille réel ;
- alertes conditionnelles : seuils, cassures, proximité d’un stop, invalidation de scénario, anomalie de données ; déduplication et notifications ciblées.

**Go/no-go** : vérifier les capacités et limites de TradingView, l’accès éventuel aux données, la nécessité d’une simulation interne et la faisabilité du canal d’alerte.

## V2.4 — Analyses avancées, statistiques, recherche documentaire, orchestration enrichie et interface éventuelle

**Statut : prévu, faisabilité à étudier.** L'allocation du portefeuille appartient à cette version. Les notions de capital investi et de gains V1.1 ne constituent pas à elles seules une performance historique.

Une éventuelle décision commerciale relève de l'étude séparée anticipée avant
V2.2, des licences de données, droits logiciels et coûts. Aucun engagement Pro,
second dépôt ou changement de licence dans cette livraison.

La recherche documentaire, l'orchestration enrichie et l'interface éventuelle
restent conditionnelles aux besoins, aux résultats G et aux données disponibles.
Les fonctions financières, statistiques et limites d'interface ci-dessous sont conservées.

### Performance historique

- valeur du portefeuille dans le temps : quotidien, mensuel, annuel ;
- performances périodiques, performance brute/nette, frais cumulés ;
- TWR, XIRR si pertinent, avec règles de calcul et flux de trésorerie fiables ;
- benchmarks : CAC 40 dividendes réinvestis, MSCI World et éventuellement Nasdaq-100, en vérifiant sources, conventions et comparabilité.

### Risque et allocation

- drawdown maximal, volatilité, concentration, corrélations ;
- allocation actions/ETF, secteurs, pays, zones, thèmes ;
- pour Trading Lab : taux de réussite, gain/perte moyens, profit factor, espérance de gain, exposition moyenne ;
- comparaison entre portefeuilles sans mélanger données réelles et fictives.

### Explication intelligente

Questions cibles :

- Pourquoi mon PEA baisse aujourd’hui ?
- Quelles positions expliquent la variation ?
- Quelle ligne pèse le plus ? Où suis-je trop concentré ?
- Qu’est-ce qui a changé depuis la semaine dernière ?
- Mon scénario Trading Lab est-il toujours cohérent avec les données vérifiées ?

### Interface web/mobile

- dashboard, graphiques de cours/volumes/indicateurs, historique, allocation ;
- sélection explicite du portefeuille et visibilité réel/fictif ;
- interaction avec ChatGPT et outils MCP ;
- interface utile, sans la rendre obligatoire pour utiliser l’API.

### Approval notification and automatic ChatGPT continuation — V2.3 or V3

Owner decision, 24 November 2026: defer this improvement to V2.3, with V3 as a
possible fallback; it is outside V2.0. The current V1.1.4 manual return remains valid.
The desired journey is independent browser approval followed by notification to
ChatGPT, explicit MCP confirmation and result verification without a second manual
message. Notification must never replace server-side approval or authorize a write.

MCP Events is a feasibility candidate, not an implemented or qualified integration.
Before scheduling delivery, verify support in the owner's actual ChatGPT surface,
subscription/callback lifecycle, authorization, deduplication and compatibility with
the proposal's five-minute expiry. Late delivery must not extend approval or blindly
repeat a write. Keep a manual fallback and preserve the separate browser audience.
See [OpenAI MCP Events documentation](https://developers.openai.com/plugins/build/mcp-events).

## Axe transversal — Orchestration des agents de développement

Cet axe est distinct du workflow métier Portfolio Intelligence Agent. L'existant
V2.0/V2.1 est une orchestration **manuelle supervisée** par le propriétaire.
L'objectif futur est une orchestration semi-automatisée ou programmatique, pas une
capacité déjà développée. Étudier d'abord Codex natif, son SDK et l'existant AIDD,
puis comparer avec une solution simple avant tout développement spécifique.

Prévoir contrats de mission structurés, graphe de dépendances, isolation Git
Worktrees, parallélisme maîtrisé, contexte transmis de façon ciblée, budgets
d'exécution, quality gates, reprise ciblée après échec et consolidation des preuves.
Conserver la validation humaine des opérations sensibles et les restrictions de
chaque mission ; une orchestration ne crée aucune autorisation implicite.

Mesurer une référence de coordination manuelle puis comparer temps de coordination,
consommation des quotas/tokens, coût, reprises et qualité des preuves à périmètre
équivalent. Aucun gain chiffré n'est acquis. Réutiliser les validations existantes,
éviter les suites/CI redondantes et le polling. La présente mission ne lance aucun
agent, ne crée aucun worktree et n'implémente pas ce mécanisme.

## Axe transversal — Architecture logicielle et ingénierie IA

**À examiner à chaque jalon, sans constituer une liste obligatoire de développements.** Proposer proactivement des technologies et approches pertinentes, même non mentionnées par l’utilisateur.

- **MCP avancé** : outils plus riches, contrats, sorties structurées, permissions, orchestration et compatibilité des clients.
- **Workflows IA** : orchestration déterministe d’abord ; LangGraph/LangChain, agents ou workflows avec état seulement si leur intérêt est démontré.
- **RAG documentaire** : rapports d’entreprises, publications, notes et recherches ; étudier embeddings, recherche hybride, reranking, citations et fraîcheur **si un corpus utile existe**. Ne pas employer le RAG pour remplacer les API de cotations ou les calculs métier.
- **Fiabilité IA** : jeux d’évaluation (evals), vérification des sources, tests de tool calling, sorties structurées, garde-fous, validation humaine pour actions sensibles.
- **Observabilité** : étudier métriques et traces sur les chemins réels : ChatGPT → MCP → services métier → ports/repositories ; REST → mêmes services ; collecteur Python → fournisseur, puis livraison HTTPS à l'ingestion → services → repositories. Aucun appel HTTP interne MCP → REST, ni appel fournisseur déclenché par une lecture de valorisation. OpenTelemetry reste une piste conditionnelle.
- **Cloud et data engineering** : pipelines, cache, files d’attente/workflows si utiles, résilience, contrôle qualité des séries temporelles.
- **Sécurité et industrialisation** : OAuth/OIDC, isolation et droits minimaux, tests contractuels, CI/CD, Infrastructure as Code si justifiée.
- **Innovation ouverte** : considérer aussi d’autres technologies futures pertinentes ; comparer avec une solution simple avant toute adoption.

Pour chaque piste : **besoin → faisabilité → PoC ciblé si nécessaire → décision → implémentation éventuelle → RETEX**. Distinguer veille, expérimentation isolée et production. Ne pas ajouter DDD/CQRS/Event Sourcing, multi-agent ou framework uniquement pour valoriser le CV.

## Principes de livraison et arbitrage

1. **PEA réel prioritaire en permanence** : aucune régression acceptable sur les données ou la sécurité.
2. **Trading Lab utile sans attendre des années** : petits incréments transversaux lorsque faisables ; pas de dépendance artificielle à la livraison complète de V2.3.
3. **Faisabilité avant planification** : vérification concrète des outils, limites et coûts ; preuves et hypothèses séparées.
4. **Architecture hexagonale conservée** : extension par ports/adaptateurs, sans usine à gaz.
5. **API-first et MCP** : nouvelles capacités métier exposées proprement, sans confier au LLM des calculs financiers officiels non implémentés.
6. **Versionnement** : V2 désigne ici une évolution fonctionnelle majeure ; une rupture de compatibilité d’API doit être évaluée et annoncée séparément.
7. **Coûts et quotas maîtrisés** : dimensionner stockage, fréquence, fournisseurs et observabilité selon l’usage réel.
8. **Tests et traçabilité** : livrer par jalons validables, avec possibilité de retour arrière pour migrations risquées.

Les contrôles d'accès API/MCP futurs conservent le MCP strictement en lecture et l'administration distincte. Aucune simulation ne passe un ordre chez un courtier.

## Exigences conservées sans version artificielle

Exports, suppression, rétention, sauvegarde et restauration conservent les exigences du [PRD financier](tasks/2026_11/2026_11_08-financial-backend-prd.md) et d'[INSTALL.md](INSTALL.md). Leur état de preuve, les procédures, la destination indépendante, le coût et l'articulation suppression/restauration restent à documenter ou vérifier selon les éléments disponibles. Aucun achèvement n'est déduit de la V1 fonctionnelle ; aucune version de livraison n'est attribuée ici.

Les mémoires AIDD, le PRD et certains résumés historiques peuvent encore décrire un état local synthétique antérieur. Leur synchronisation relève d'un lot ultérieur ; cette roadmap ne clôt aucune règle comptable ni gate de sécurité par simple changement documentaire.

## Livrables professionnels et vision large

PEA Tracker sert de laboratoire concret pour API-first, MCP, OAuth, sécurité, cloud, automatisation, données, ingénierie IA et développement assisté par Codex.

Livrables prévus : RETEX technique complet, guide de bonnes pratiques API-first/MCP/IA, article technique public, publication LinkedIn. Montrer des décisions d’architecture justifiées et des résultats, sans se présenter prématurément comme expert. Capitaliser sur les enseignements pour de futurs projets, notamment Landing Factory.
