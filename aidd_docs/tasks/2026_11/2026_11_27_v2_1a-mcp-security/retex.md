# RETEX vivant — première orchestration manuelle V2.1

## Faits acquis au cadrage

- Deux sessions maximum, lancées manuellement par le propriétaire ; aucun Orchestrator ni sous-agent.
- Un même commit A, deux worktrees et branches indépendants ; chaque lot possède ses tests et son sous-dossier documentaire.
- Les fichiers communs restent au pilote pour éviter les conflits documentaires artificiels.
- Autorisation locale de commit donnée au lancement ; push/merge gardés au pilote. Un agent ne demande pas plusieurs fois la même autorisation.
- Le commit de départ et le SHA final sont des preuves ; le second se restitue après commit, évitant l'autoréférence.
- Coût/rétention/capacité des logs et choix GitHub natifs doivent précéder le code/outillage ; les inconnues restent inconnues.

## Bilan consolidé E — 30 novembre 2026

- A `07963e4`, B `73853dd`, D partiel `e1398bf`, intégration B/D `c8016d4`, C `fb58e66`.
  Aucune fusion en conflit observée ; D n'a finalement pas touché les wrappers.
- B livré sans refonte auth ; C limité aux descriptions, tests et inventaire des
  finalités. D a livré CI/inventaire sans forcer un développement F1 non qualifié.
  Report F1 décidé par le propriétaire le 29 novembre, non bloquant V2.1 ; conserver
  la distinction « développé », « testé », « différé » au lieu d'annoncer D complet
  au regard de son périmètre initial. F4 qualifié sans retrait de champs.
- Deux sessions étaient prévues pour B/D, lancées par le propriétaire ; C/E
  réalisés ensuite par le pilote. Aucun gain de temps quantifié : temps actif et
  coût de coordination non mesurés. Les durées Vitest ne les remplacent pas.
- Les CI vertes B/D et C ne lançaient pas les tests de ces deux lots : seuls cinq
  contrôles de politique et un SDK. Lire la commande exacte avant de revendiquer
  une preuve Linux ; E sélectionne désormais explicitement les six C et trois B.
- E : 15 cas Vitest et typecheck passés sous Linux local sans réseau. Les cinq
  contrôles Node sont déjà dans les quinze ; ne pas les compter deux fois.
  Docker était arrêté, son démarrage a été autorisé. Image locale réutilisée,
  aucun téléchargement/installation. ARM64/Node 22.23.4 reste distinct du runner
  hébergé x64/Node 22.14.0. Ni campagne fournisseur ni ancien audit relancé.
- L'absence de compteur Cloudflare ne prouve pas une consommation nulle. Le
  relevé Free + réglages est acquis ; les inconnues restantes sont consignées
  sans nouvelles demandes répétées après l'arbitrage de périmètre.
- Main a reçu un guide/README documentaire (`9258556`) ; V2.0.1 se développe
  indépendamment (`f39d49e` observé pendant E : préparation offline, aucun outil
  MCP changé, codebase-map seul fichier commun). Lire les objets Git et préserver le travail des autres
  worktrees, puis arbitrer le contenu final à la livraison ; ne pas faire de
  merge automatique ni de rollback vers une version qui effacerait un correctif.

## Limites et suite

[Rapport E](E/report.md) et [procédure](../../../releases/v2.1.0-delivery.md).
Pas d'extension vers orchestration autonome, de garantie LLM/OWASP ou de preuve
production inventée. La revue peut accepter le périmètre technique retenu ;
publication et déploiement restent des actions distinctes. Aucun worktree supprimé.


## Capitalisation V2.0 / V2.0.1 / V2.1 — clôture du 6 décembre 2026

- **Orchestration supervisée** : le propriétaire lance et coordonne les sessions,
  répartit les lots et arbitre les autorisations. Worktrees et branches isolent
  les travaux. B traite les frontières de sécurité, C les contrats de contexte,
  D la CI/l'inventaire avec F1 différé, E l'intégration et les preuves. Ce n'est
  pas un système multi-agents autonome. Aucun sous-agent ajouté pour la clôture.
- **Spec-Driven Development** : partir des contrats et critères existants,
  conserver les règles financières exactes, rattacher chaque décision aux preuves.
  V2.0.1 sépare référencement administratif et approbation financière ; son correctif
  est accepté/livré avant intégration V2.1. Source, runtime et opérations de données
  sont trois livraisons distinctes, pas un unique statut « terminé ».
- **Context Engineering** : index de mémoire concis, lecture ciblée des contrats,
  référence de départ et SHA final explicites. Les checkpoints anciens sont datés,
  jamais réécrits en succès rétrospectifs. Transmettre état réel, limites, autorisations
  et prochaines actions dans le dépôt plutôt que dépendre des conversations.
- **Harness Engineering** : contrats SDK, fixtures synthétiques, gates de permissions,
  commandes CI explicites, imports D1 natifs isolés et lecture de production minimale.
  Une CI verte ne prouve que les cas réellement sélectionnés : B/C étaient absents
  des premières commandes vertes. La CI corrigée et finale passe 15/15 avec typecheck.
- **Preuves sans duplication** : V2.0 conserve ses campagnes ; V2.0.1 réutilise 95 cas
  puis ajoute neuf D1 natifs ; V2.1 réutilise ces acquis et cible son différentiel.
  Les cinq contrôles Node recouvrent cinq des quinze Vitest. Aucun retest applicatif,
  PoC, installation ou déclenchement CI manuel pendant la livraison de décembre.
- **Contexte/quota** : petites sorties, lectures ciblées, bilan privé expurgé,
  checkpoint source/runtime et reprise courte économisent le quota. Les validations
  redondantes et l'attente de CI coûtent du contexte sans ajouter de preuve.
  Durées globales, gains de productivité et coût par agent ne sont pas mesurés :
  ne pas inventer d'économies chiffrées ni confondre temps de test et temps de travail.
- **Production** : identifier la vraie version stable immédiatement avant déploiement,
  comparer les bindings, vérifier les approbations actives sans les modifier,
  déployer seulement le Worker concerné. Le refresh utilisateur et les métadonnées
  mises en cache dans Codex sont distincts ; ne pas inventer une acceptation client.
- **Suite** : ne pas rouvrir l'audit OWASP, ni F1 par défaut. V2.2 commence par
  stockage/rétention puis données avancées, sans étendre automatiquement la collecte.
  La stratégie commerciale séparée et les articles sont des décisions, pas du code.

### Point d'entrée pour une nouvelle session

1. Lire AGENTS.md, [roadmap](../../../roadmap.md), [preuve finale](../../../releases/v2.1.0-validation.md)
   et [procédure](../../../releases/v2.1.0-delivery.md), puis les seules mémoires utiles.
2. Distinguer tag source du 30 novembre et runtime du 6 décembre. Ne pas déplacer
   `v2.1.0` pour les commits documentaires ultérieurs. F1 non développé/testé.
3. Vérifier la visibilité des nouvelles descriptions dans un client frais si cette
   limite reste ouverte ; ne pas demander de nouvelles transactions pour la lever.
4. Ne créer des worktrees V2.2 qu'à la mission suivante. Préserver les preuves privées
   archivées localement, jamais les publier. Les références publiques restent dans Git.
