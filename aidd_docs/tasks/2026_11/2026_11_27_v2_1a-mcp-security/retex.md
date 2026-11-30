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
