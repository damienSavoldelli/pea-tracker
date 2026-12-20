# V2.2 — Clôture B1 et préparation B2

20 décembre 2026. Base locale vérifiée : main,
`759c7ac03a7c47e758d2833bf2eae0515cdda3ef`, arbre/index propres au départ.
Branche documentaire : `docs/v2.2-b1-closure-b2-plan`.

## Décision et portée

B1 est clôturé sur les résultats acquis transmis par le propriétaire ; l'orientation
D1 vers Turso/libSQL est validée par celui-ci le 20 décembre 2026. Cette clôture
ne vaut ni contrat de rétention achevé ni validation de migration en production.
Le candidat documentaire reste soumis à validation humaine avant intégration.

Cette mission autorise uniquement la branche et la préparation documentaire B2.
Aucun développement, sous-agent, worktree supplémentaire, nouveau PoC, retest,
installation, accès distant, déploiement, écriture D1/Turso, staging, commit ou push.
L'exécution de B2 requiert une nouvelle mission autorisée ; B2.5 exige une
autorisation explicite de migration réelle. D1 reste en production jusque-là.

Sources : [cadrage A clos](../2026_12_06_v2_2a-feasibility/plan.md),
[contraintes et projections historiques](../2026_12_06_v2_2a-feasibility/storage.md),
[roadmap](../../../roadmap.md) et synthèse propriétaire du 20 décembre.
Le rapport de compatibilité déjà produit n'est pas présent dans les documents
AIDD locaux consultés. Le propriétaire autorise explicitement la réutilisation de
sa synthèse fournie dans cette mission : aucune nouvelle analyse de code ou SQL
n'est réalisée, aucune lecture du rapport complet n'est revendiquée.

## B1 — mesures acquises

| Date / fenêtre | Mesure rapportée |
| --- | --- |
| 6 décembre | 24 969 216 octets |
| 8 décembre | 28,77 Mo |
| 18 décembre | 43,39 Mo |
| 6–18 décembre, 12 jours calendaires | Environ +73,8 % observés |
| Dernier relevé glissant 24 h, date exacte non fournie | Environ 4 120 lignes lues et 2 650 écrites |
| D1 Free | Limite de 500 Mo par base |
| Seuil opérationnel proposé | 450 Mo, marge de 50 Mo sous le plafond |

Mo décimaux ; précision conservée telle que transmise. La croissance observée
n'est pas une pente garantie à long terme : aucune date de saturation ni projection
exponentielle n'en est déduite. La fenêtre 24 h n'est ni une moyenne durable ni un
budget de scans supplémentaire. Ces données ne qualifient pas de nouveaux flux.
Le seuil de 450 Mo reste proposé, sans alerte ni purge implémentée.

La rétention reste un chantier distinct du moteur : durée intraday, clôtures durables,
OHLCV/cache, horizon des reçus et rejeux, conservation des ancres et exigence existante
de 12 mois doivent être arbitrés avant toute suppression ou extension de collecte.
Le surcroît de capacité Turso ne remplace pas ce contrat. Les contraintes immuables
et projections historiques de storage.md restent des références, pas des mesures actuelles.

## POC-DATA-01 — preuves réutilisées et limites

| Acquis rapporté | Portée |
| --- | --- |
| Turso Cloud Free | 5 Go de stockage global, 500 millions de lectures et 10 millions d'écritures mensuelles ; enveloppes rapportées, non revérifiées ici |
| Plateforme observée | Région primaire AWS Francfort, libSQL, SQLite 3.47.0 |
| SQL / Node | Sept tests SQL synthétiques réussis ; connexion Node.js 22.14.0 validée |
| Worker local | Wrangler 4.158.0 avec `@libsql/client/web` validé localement |
| Sauvegarde/restauration synthétique | Export SQLite de 32 Kio, intégrité locale, restauration distante dans une seconde base ; données et quatre triggers conservés |
| Suppression après restauration | Refus observé ; cause SQL exacte non confirmée, donc protection métier non démontrée par ce seul refus |
| Compatibilité examinée | Neuf migrations et sept dépôts de persistance : aucun blocage SQL avéré ; adaptation applicative nécessaire |

Restent non qualifiés : limite individuelle de stockage, résidence complète des
données au-delà de la région primaire, runtime Workers en production, exécution des
neuf migrations réelles et contrats des sept dépôts. Ni le succès synthétique ni
l'examen SQL ne prouvent transactions, concurrence, sécurité ou idempotence métier.
Aucun quota courant ou engagement fournisseur n'est garanti par cette consolidation.

## B2 — missions et dépendances

| Mission | Entrées / dépendances | Livrable et critères de sortie proposés |
| --- | --- | --- |
| B2.1 — neuf migrations SQL | Synthèse de compatibilité acquise, neuf migrations et invariants existants ; mission d'exécution à autoriser | Matrice migration par migration sur données synthétiques : ordre, schéma, contraintes, index, clés étrangères, quatre triggers et erreurs attendues ; base vierge et évolution peuplée ; expliquer les refus de suppression sans affaiblir les protections |
| B2.2 — adaptateurs libSQL | B2.1 accepté ; ports et contrats existants conservés | Adaptateurs pour les sept dépôts, composition/configuration isolée, correspondance paramètres/résultats/erreurs et atomicité ; décimaux exacts et contrats de lecture historiques préservés ; aucune activation de production |
| B2.3 — validation métier et sécurité | B2.1 et candidat B2.2 identifié | Matrice de preuves ciblées : équivalence métier D1/libSQL, concurrence, transactions/rollback, rejouabilité/idempotence, conflits et échecs ; REST/MCP/OAuth et approbation financière indépendante inchangés ; qualification Workers cible sur environnement isolé seulement après autorisation adaptée |
| B2.4 — préparation de bascule | B2.3 accepté ; limites de stockage, résidence et runtime arbitrées avant GO | Plan sauvegarde/restauration, comparaison exacte, fenêtre d'arrêt des écritures/collecte, critères GO/NO-GO et retour arrière ; candidat, périmètre et responsabilités identifiés ; aucune donnée réelle déplacée sans autorisation dédiée |
| B2.5 — migration réelle | B2.4 accepté, validation humaine du candidat final et autorisation explicite de bascule | Exécution contrôlée, rapprochement avant/après, conservation des preuves privées et décision de reprise ou retour arrière ; aucun accès réel autorisé par le présent plan |
| C et suivants | Bascule B2.5 validée ; contrat de rétention/capacité avant extension de collecte | Développement sur Turso, avec leurs propres critères et autorisations ; ne pas anticiper leur implémentation dans B2 |

Chaîne critique : **B2.1 → B2.2 → B2.3 → B2.4 → B2.5 → C et suivants**.
La préparation des critères B2.3 et du plan B2.4 peut avancer sur documents stabilisés,
mais leur acceptation dépend des résultats amont. Dans B2.2, ne paralléliser des
dépôts qu'après stabilisation du contrat partagé et attribution de fichiers disjoints ;
transactions partagées et composition restent coordonnées par l'orchestrateur.

Chaque future mission précisera base, branche/worktree, fichiers possédés, entrées,
livrables, tests acquis réutilisés, seuls contrôles affectés à exécuter, budget et
conditions d'arrêt. Réutiliser les preuves D1 et financières existantes ; ajouter
uniquement les vérifications que le changement de moteur rend nécessaires. Aucun
retest général, nouvelle CI obligatoire ni framework n'est un prérequis automatique.

## Invariants et gates de bascule

- Préserver les ports, le domaine, REST, MCP, OAuth et la séparation administration,
  ingestion, `portfolio:write` et approbation navigateur `portfolio:approve`.
  L'approbation serveur porte sur l'intention exacte ; aucun flag client ne l'accorde.
- Conserver décimaux exacts, journal, ancres, reçus, historique et réponses de rejeu ;
  aucune transaction fictive dans le PEA réel. Les tests de migration restent synthétiques
  tant qu'une autorisation distincte ne couvre pas l'emploi protégé de données réelles.
- Conserver D1 actif jusqu'à B2.5 ; aucune double écriture permanente. La comparaison
  porte sur des états cohérents et une fenêtre contrôlée, sans divergence silencieuse.
- En B2.4, définir sauvegarde récupérable et contrôle d'intégrité, correspondance
  schéma/données/triggers, rapprochement des projections métier et gestion des écritures
  en vol avant de reprendre le service. Inclure collecte, reçus et approbations en cours.
- Distinguer retour avant reprise des écritures et retour après écritures Turso :
  interdire le retour aveugle à un D1 devenu obsolète. Prévoir arrêt, rapprochement des
  écritures post-bascule et restauration validée, ou maintenir NO-GO si non démontrable.
- Stockage individuel, résidence complète, quotas et runtime cible sont à qualifier
  ou arbitrer explicitement avant GO ; aucun service payant ni ressource supplémentaire
  n'est autorisé par ce plan. La rétention ne doit pas être résolue par une purge implicite.

## Organisation future — Codex natif et AIDD

Les PoC SDLC 01 et 02 ont confirmé la délégation native parallèle et séquentielle
sur données synthétiques, selon les résultats transmis. Les deux reviewers ont
détecté les six défauts connus ; aucune supériorité de la revue indépendante n'est
démontrée. L'isolation effective par worktrees avec délégation native reste à démontrer.
Ces acquis sont réutilisés sans répétition des PoC et sans publier la procédure
interne détaillée de revue ni d'informations commerciales privées.

Organisation préparée, non lancée :

1. Un orchestrateur et deux spécialistes maximum simultanément ; aucune délégation
   récursive. Seules les missions indépendantes peuvent être parallèles.
2. Développeurs sur branches/worktrees isolés ; démontrer l'affectation effective et
   l'absence de modifications croisées avant travail parallèle. Si cette isolation
   n'est pas établie, rester séquentiel ; aucun nouveau PoC autorisé ici.
3. Revue indépendante sur un candidat identifié (base, SHA et périmètre), suivie
   d'une validation humaine avant intégration finale via branche/PR. Une modification
   ultérieure impose le réexamen des preuves affectées ; aucun merge automatique.
4. AIDD conserve missions, dépendances, décisions et preuves publiques nettoyées.
   L'orchestration de développement reste distincte des workflows métier G1–G3.

Pour chaque mission, relever dans un bilan agrégé : durée écoulée et coordination,
consommation de quotas/tokens lorsqu'observable, temps/nombre d'interventions humaines,
résultats attendus/obtenus, contrôles exécutés ou réutilisés, corrections et incidents
d'isolation. Une mesure indisponible est « non observée », jamais zéro. Comparer à
la coordination supervisée existante sans annoncer de gain à l'avance.

## Sortie de cette préparation

B1 clos avec réserves de rétention transférées ; orientation Turso validée ; missions
B2 préparées, non démarrées. Arrêt après vérification documentaire locale pour
validation humaine. Aucun commit existant ne représente encore ce candidat modifié.
