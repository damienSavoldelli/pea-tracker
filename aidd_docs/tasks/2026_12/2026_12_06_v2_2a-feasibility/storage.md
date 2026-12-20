# V2.2-B — Stockage, rétention et protocole de mesure proposé

## Mise à jour — 20 décembre 2026

B1 clos sur les mesures et PoC acquis transmis ; orientation Turso/libSQL validée
par le propriétaire. [Consolidation B1 et missions B2.1–B2.5](../2026_12_20_v2_2b-migration/plan.md).
D1 : 24 969 216 octets le 6 décembre, 28,77 Mo le 8, 43,39 Mo le 18 ;
environ +73,8 % sur 12 jours calendaires, sans extrapolation certaine à long terme.
Dernier relevé glissant 24 h : environ 4 120 lignes lues et 2 650 écrites.
Limite D1 Free : 500 Mo/base ; seuil opérationnel proposé : 450 Mo.
La rétention reste distincte du moteur et non implémentée ; D1 reste en production
jusqu'à B2.5 explicitement autorisé. Le protocole et les états du 6 décembre ci-dessous
sont historiques : aucune nouvelle campagne B1 n'est requise par cette clôture.

6 décembre 2026. **A clos par validation propriétaire ; B1 non engagé.**
[Cadrage et statuts](plan.md). Les chiffres ci-dessous réutilisent des preuves ;
aucune mesure distante, sauvegarde, migration ou suppression n'a été exécutée ici.

## 1. Contraintes vérifiées dans le code

| Objets / source | Invariant et dépendance | Conséquence pour B |
| --- | --- | --- |
| [Observations 0004](../../../../migrations/0004_quotations.sql) | FK instrument `ON DELETE RESTRICT` ; identité unique `(instrument_id,provider,price_kind,adjustment,fetched_at)` ; `last_trade/session_close`, `unadjusted` ; déclaration et record JSON, décimaux TEXT | Ne pas réutiliser cette table pour bougies ou séries ajustées sans contrat distinct ; ne pas effacer un instrument référencé |
| Triggers `quotation_no_update`, `quotation_no_delete` | Refus de toute modification/suppression ; `quotation_conflict_guard` refuse une déclaration différente sous la même identité | Une tâche DELETE de rétention serait refusée ; lever ces gardes changerait le contrat et réclame migration approuvée, pas maintenance anodine |
| Index `quotation_market_history`, `quotation_collection_history` | Historique par temps marché avec outcome, et historique par temps de collecte ; PK/unique ajoutent des index | Compter tables, JSON dupliqué, reçus et index dans la capacité ; index de collecte ne remplace pas l'ordre marché |
| `quotation_batch_outcomes` 0004 | PK `(subject,idempotency_key)` ; `canonical_input` et `original_outcome_json` ; triggers interdisant UPDATE/DELETE | Les reçus conservent eux aussi le contenu d'observations ; ne pas estimer le gain d'une purge des seules lignes de prix |
| [Append D1](../../../../src/adapters/d1/quotations.ts) et [port](../../../../src/ports/quotations.ts) | Batch atomique : ajout des observations si reçu absent, création du résultat original ordonné, lecture du reçu ; input différent sous même clé → 409 ; doublon exact réutilisé | Garder les reçus préserve le résultat d'un rejeu même si l'historique était archivé ; cela peut renvoyer des records absents de l'historique et reste un coût de stockage |
| Même append, reçu supprimé hypothétiquement | Une ancienne clé serait à nouveau absente ; l'appel pourrait recréer observations/résultat/identités ou changer le résultat selon lignes restantes | Aucun TTL de reçu ni horizon d'idempotence n'est défini actuellement ; conserver les refus de conflits et décider du comportement des anciens journaux avant rétention |
| Snapshot D1 | Trois requêtes : succès le plus récent par temps marché ; dernière tentative par fetched_at ; dernier succès par fetched_at | Pas de table « dernières cotations » indépendante. Préserver ces trois témoins, éventuellement hors fenêtre : un échec récent ne doit pas faire disparaître le dernier succès |
| Historique D1 | Succès filtrés par temps marché, pagination stable `(market_timestamp,fetched_at,id)` | Une rétention change couverture, liens/cursors et réponses ; définir bornes/historique archivé et comportement du curseur ancien, sans tronquer silencieusement le contrat |
| Ouvertures 0003, opérationnelle 0007, registre 0008 | Révisions/positions/outcomes immuables, ancres JSON et gardes de référence ; identité propriétaire/portefeuille et adoption conservées | Conserver intégralement ; vérifier aussi références JSON non matérialisées en FK |
| Journal 0005/0007/0009 | Événements et outcomes immuables, séquence/version et contrepassations liées ; journal versionné, pas historique mutable | Aucune purge au titre de « market data » ; maintien exact prix/décimaux/flux/PRU et idempotence financière ; plafond courant de séquence à considérer séparément si nécessaire |
| Approbations 0006 et adaptateur | Intention/digest/temps immuables ; transitions prepared→approved→consumed autorisées ; expiration distincte de conservation | Une expiration n'autorise aucune suppression. Conserver intégrité du circuit indépendant et preuves d'usage unique ; rétention à décider séparément |
| [Valorisation](../../../../src/application/valuation.ts), [référence de performance](../../../../src/domain/performance.ts), registre | Lecture des snapshots ; référence marché conserve notamment `quotation_id`, provenance, temps et valeur ; référence courtier distincte | L'absence de FK prix dans le journal ne prouve pas l'absence de dépendance de preuve. Inventorier références sémantiques/JSON et préserver les ancres ; rollback Worker seul ne restitue pas D1 |

### Contrat de rétention à décider avant code

Option minimale de B1 : **aucune suppression**. Pour une évolution ultérieure,
arbitrer explicitement : quelles données restent consultables 12 mois ; quelles
preuves restent en ligne/archivées ; durée de rejeu des journaux collecteur ;
résultat exact attendu avant/après archive ; comportement après horizon expiré ;
identifiants, conflits de même observation et idempotence sous concurrence/reprise.
Un refus explicite d'une clé expirée demanderait un mécanisme/version de contrat
nouveau ; ne pas le supposer présent. Un simple hash ne reconstitue ni le résultat
original du reçu ni les prix/provenances : conservation de digest seule insuffisante
pour promettre le rejeu exact actuel.

L'exigence actuelle [INSTALL](../../../INSTALL.md#persistence-location-and-recovery-policy)
conserve transactions/corrections/snapshots jusqu'à suppression propriétaire et
cotations au moins 12 mois. Le passage à intraday court + daily durable doit être
approuvé comme évolution contractuelle s'il réduit cette consultation ; les deux
résolutions ne sont pas interchangeables. « Durable » n'est pas rétention illimitée
et ne dispense pas de capacité/droits/sauvegarde.

## 2. Projections réconciliées

Source : [V2.0E phase 3](../../2026_11/2026_11_24_collector-finalization/phase-3.md).
Base synthétique locale : 212 992 octets ; après 26 cycles/520 observations :
1 789 952 octets, soit **1 576 960 octets de croissance** ; après 52 cycles :
croissance 3 158 016 octets. Mesure native locale `meta.size_after`, reçus/JSON/index
inclus ; ni mesure de production ni écritures facturées. Aucun test rejoué.

Hypothèses : 20 instruments, 26 cycles/jour de semaine, cadence 30 min, payloads
de la fixture, sans collecte additionnelle/reprise. Le collecteur tourne en semaine
y compris certains jours de marché fermé : 252 jours de bourse est une simplification.
Référence 12 mois V2.0.1 : `[2026-11-30,2027-11-30)`, 261 jours de semaine ; modèle
22 jours/mois : 264 jours. Pour un nouvel horizon, recalculer le calendrier exact.

Formules linéaires, pas bornes garanties :

```text
G(N,J,C) = 1 576 960 × (N/20) × J × (C/26) octets
à C=26 : G = 78 848 × N × J
observations = N × C × J ; reçus ordinaires = C × J
S_future = S_actuel + G + G_autres + G_nouveaux_flux
condition proposée : S_future + réserve <= plafond base du plan
```

L'allocation par instrument partage linéairement les coûts communs ; ce n'est pas
une pente marginale mesurée à 21/24. Mo = 1 000 000 octets ; MiB = 1 048 576.

| N | J | Observations | Croissance octets | Mo décimaux |
| ---: | ---: | ---: | ---: | ---: |
| 20 | 252 | 131 040 | 397 393 920 | 397,394 |
| 20 | 261 | 135 720 | 411 586 560 | 411,587 |
| 20 | 264 | 137 280 | 416 317 440 | 416,317 |
| 21 | 261 | 142 506 | 432 165 888 | 432,166 |
| 21 | 264 | 144 144 | 437 133 312 | 437,133 |
| 24 | 261 | 162 864 | 493 903 872 | 493,904 |
| 24 | 264 | 164 736 | 499 580 928 | 499,581 |

Les « environ 397 Mo/an » de livraison V2.0 sont donc corrects **pour 252 jours**,
pas une conversion de 416 Mo en MiB. La taille distante historique 10 375 168 octets
plus G(20,252,26) donnait 407 769 088 octets ; aucun solde courant n'en découle.

Hypothèses de prudence reprises de V2.0.1 : plafond de planification
500 000 000 octets et réserve 50 000 000 octets (10 %), sans arbitrer une éventuelle
interprétation binaire de la limite fournisseur. À 21 instruments/261 jours :
`S_actuel + G_autres <= 17 834 112` ; à 264 jours : `<=12 866 688`.
Ces valeurs sont des budgets calculés, **pas de la place libre mesurée**.
À 24, la croissance seule dépasse le budget de 450 Mo : admission durable non
justifiée sous ce modèle, même si le plafond technique du collecteur est 24.

À 15 minutes, le modèle à cycles doublés double approximativement la croissance ;
aucun gain de capacité par réutilisation de session HTTP. À 24 mois, recalculer les
jours et l'évolution des payloads plutôt que promettre deux ans par simple slogan.

Watchlists : N = cardinalité de l'union des instruments collectés, pas somme des
listes/portefeuilles. Inclure échecs enregistrés, reprises manuelles et secondaires.
OHLCV : `N_séries × sessions × granularités × versions × octets_mesurés_par_barre`
+ index/reçus/cache ; aucun octet/barre acquis aujourd'hui. Cache à la demande :
volume dépendant des clés distinctes, profondeur, TTL et corrections ; cache miss
peut coûter requête fournisseur/écriture même sans nouvel instrument détenu.

## 3. Limites officielles et coût

Sources officielles consultées le 6 décembre 2026 :
[D1 limites](https://developers.cloudflare.com/d1/platform/limits/),
[D1 tarification](https://developers.cloudflare.com/d1/platform/pricing/),
[Workers tarification](https://developers.cloudflare.com/workers/platform/pricing/).
Free : 500 MB/base, 5 GB/compte, 5 millions de lignes lues/jour et 100 000 écrites/jour,
50 requêtes/invocation Worker ; Time Travel 7 jours. Index compris en stockage et
maintenance d'index contribuant aux écritures. DELETE consomme aussi des écritures.
Workers Free : 100 000 requêtes/jour et 10 ms CPU/invocation. Ce sont des limites
publiées, pas des mesures d'usage ou du plan courant.

Comparaison tarifaire uniquement, aucune souscription : Workers Paid minimum
5 USD/mois ; D1 inclusions 25 milliards lectures/50 millions écritures et 5 GB/mois,
puis 0,001 USD/million lu, 1 USD/million écrit, 0,75 USD/GB-mois. Limite Paid
10 GB/base distincte de l'enveloppe gratuite. Ajouter autres services/compte et
taxes/tarif/date le cas échéant ; aucun coût total réel établi. Sur Free, quota dépassé
ne doit pas être interprété comme dépassement payant automatique autorisé.

## 4. Comparaison des stratégies

| Stratégie | Avantage | Coût / risque / condition |
| --- | --- | --- |
| Conservation intégrale | Compatibilité et preuves/rejeu simples | Croissance non bornée ; seulement si capacité/horizon justifiés ; aucun « gratuit indéfini » |
| Intraday glissant | Borne les observations ordinaires | Migration du contrat immutable ; reçus volumineux persistent ; trois témoins de snapshot, références et historique à protéger ; durée non fixée dans A |
| Clôtures quotidiennes durables | Réduit densité et permet séries journalières | Seulement close réellement déclaré/qualifié ; dernier point 30 min insuffisant ; ajustements/corrections/droits et conservation à définir |
| OHLCV à la demande/cache | Limite collection préalable | Latence/miss/quotas/droits, révisions et reproductibilité ; l'éviction ne doit toucher ni journal ni ancres ; pas de fournisseur dans lecture V1 |
| Hybride | Compromis plausible entre intraday, daily et cache | Contrat le plus exigeant : archive/rejeu, réconciliation des projections et réversibilité ; **hypothèse préférée, faisabilité conditionnelle** |

## 5. Protocole B1 proposé : mesure sans modification

1. **Autorisation ciblée préalable.** Désigner environnement/base/compte avec le
   propriétaire, confirmer lecture seule et conservation privée des résultats. A ne
   lance aucune opération distante. Lire le skill Wrangler avant la future opération.
   Aucune extraction de credentials ni script d'authentification ; commandes officielles.
2. **Relevé initial minimal.** Abonnement Workers applicable (pas forfait de zone),
   limite base/compte, taille distante, autres usages partagés et rétention Analytics.
   Commande officielle candidate vérifiée documentairement : `wrangler d1 info <DB> --json`
   avec sélection de configuration/environnement validée ; sinon dashboard officiel.
   Vérifier aide/version avant exécution. Ne pas inventer une attribution octets/table.
3. **Inventaire agrégé borné.** Version de schéma/objets, counts/ancienneté par famille,
   observations succès/échec et reçus ; min/max fetched/market ; distribution de tailles
   JSON sur échantillon borné si nécessaire. Commencer par métadonnées/analytics,
   évaluer le coût des scans puis faire approuver une requête agrégée exacte si utile.
   COUNT et LENGTH ne sont pas gratuits ; interdire SELECT * et exports financiers
   pour la seule capacité. Pas d'identifiants/symboles/positions publiés dans AIDD.
4. **Fenêtre proposée : 7 jours**, incluant collecte et jours fermés, au plus un relevé
   manuel agrégé/jour, sans nouvelle automation. Analytics préexistantes sur 31 jours
   si disponibles pour compléter ; si absent, constater l'inconnu sans polling.
   Relever période UTC, taille octets, observations/reçus ajoutés, lignes lues/écrites,
   erreurs/quotas, nombre de requêtes et CPU/latence Worker. Séparer temps SQL,
   durée end-to-end, exécution collecte et attente Actions. Une semaine peut être
   atypique : elle calibre un modèle, ne certifie pas douze mois.
5. **Méthode d'observation.** [Analytics D1](https://developers.cloudflare.com/d1/observability/metrics-analytics/)
   fournit taille/rows/latence SQL, avec rétention publiée 31 jours ; les erreurs avant
   SQL peuvent manquer. Relever les `meta.rows_read/rows_written/size_after` uniquement
   là où déjà disponibles ; aucune instrumentation nouvelle durant B1. Au besoin,
   une future fixture native locale séparément autorisée mesure amplification d'une
   ingestion/relecture/rejeu, sans réexécuter la campagne V2.0E ni écrire en production.
6. **Analyse.** Calculer delta taille/jour/cycle et ratios reçus/observations ; détecter
   pages allouées/fragmentation, petits échantillons et captures manquantes. La somme
   des longueurs JSON n'est pas la taille physique et DELETE ne garantit pas de
   récupérer immédiatement les octets. Projeter 12/24 mois, 20/21/24 et une charge
   watchlist explicitement synthétique avec intervalles/scénarios de sensibilité,
   payloads/erreurs/retours cache et G_autres. Ne pas compter deux fois reçus/index.
7. **Charge/coût.** Séparer lignes logiques insérées, scans, écritures facturées/index,
   requêtes/invocation et CPU ; agréger tous les usages du compte. Projection coût
   API = unités facturables × tarif/date applicable ; abonnement séparé. Pour métrique
   inaccessible : non disponible, pas zéro ; dashboard officiel si Wrangler ne la donne
   pas. Aucun besoin de permissions supplémentaires automatique.
8. **Décision humaine.** Confirmer données/confiance, horizon contractuel, capacité et
   seuils. Réserve 10 % et seuil de revue anticipée proposés à valider : revue si
   projection franchit 90 % de 500 Mo ou horizon de saturation <90 jours. Arrêt
   immédiat pour quota/CPU dépassé, permission inattendue ou nécessité de scan/export
   non autorisé. Aucune purge ni extension de collecte comme réponse automatique.

Preuve publique : date/période, version source et schéma, méthode, unités, calculs,
résultat de gate et limites expurgés. Données de production et détails de compte
restent privés ; seuls agrégats expressément approuvés peuvent être publiés. Aucun
appel GraphQL artisanal avec token Wrangler : utiliser le dashboard si CLI insuffisant.
[Référence commandes](https://developers.cloudflare.com/d1/wrangler-commands/).

## 6. Migration/réversibilité : gates B2 ultérieurs

- Inventorier preuves conservées, références JSON et lecteurs REST/MCP/collecteur ;
  versionner le contrat d'archive/rejeu et le format des daily, sans mutation du journal.
- Favoriser une préparation additive isolée ; comparer copies/projections avec originaux.
  Préserver timestamps, UUID, canonique, décimaux, refus de conflits et résultats de rejeu.
- Sauvegarde chiffrée fraîche, manifeste/checksum et clé détenue indépendamment,
  restauration locale fidèle avec ordre tables puis données ; preuve sur génération
  concernée. Réutiliser V2.0/V2.0.1, sans prétendre qu'une copie indépendante prouve
  la récupération de clé après perte du Mac. Rotation 30 jours et RPO≤24 h/RTO≤4 h
  sont des cibles héritées, pas garanties observées.
- Vérifier intégrité/FK, triggers/index, migrations, compteurs, valeurs exactes et lectures
  aux frontières de fenêtre ; tests ciblés synthétiques conflits/rejeu/concurrence,
  reprise interrompue, dernière tentative en échec, ancre ancienne et curseur ancien.
- Chiffrer stockage temporaire double, exports bloquants, archive, transfert et temps
  de restauration ; pas de nouvelle ressource ni plan payant implicite.
- Distinguer rollback code, retour de projection et restauration des données supprimées.
  Sans restauration démontrée et protocole de bascule propriétaire : **NO-GO destructif**.
  Time Travel 7 jours Free n'est pas une sauvegarde indépendante.

## 7. Mission V2.2-B1 prête à validation

**Objectif :** décider une conservation compatible avec les contrats et une capacité
mesurée, avant extension de collecte. **Base intégrée :**
`1a7c8e213bba5b677051ab92faa22d57b334603f`, après squash de la PR #1 ; le cadrage
initial `e95f5c9` remplace l'ancienne préparation non publiée sur `7ae85a4`.
Après intégration autorisée de la PR de clôture, relever le SHA final de main et
transmettre ce protocole avec le [handoff B1](plan.md#handoff-vers-une-nouvelle-session-b1).
La clôture de A ne vaut ni lancement B1 ni autorisation de lecture D1.
**Responsable :** propriétaire pour accès et décisions,
session unique pour analyse. Branche documentaire proposée, non créée.

**Entrées :** ce protocole, preuves V2.0E/V2.0.1, contrat cotations, migrations,
sauvegarde/reprise et configuration privée contrôlée par le propriétaire.
**Autorisation à obtenir :** relevés distants read-only de taille/usage/plan, requêtes
agrégées exactement relues et leur enveloppe de scans ; observation sans automatisation.
**Exclusions :** code, installations, sous-agents, nouvelles collectes, export complet,
purge/migration/restauration distante, activation payante et opérations financières.

**Budget proposé :** 2 h d'analyse, fenêtre de 7 jours/au plus 8 relevés initial+quotidiens ;
quota de scans chiffré après le premier relevé de métadonnées et avant SQL coûteux ;
aucune dépense additionnelle autorisée. Si les compteurs existent déjà sur fenêtre
suffisante, ne pas attendre artificiellement une seconde fenêtre.
**Livrable :** matrice mesuré/projeté/inconnu, stratégie comparée, contrat de rétention
proposé, coûts/risques de migration et GO/conditionnel/report pour B2 et collecte.
**Acceptation :** S_actuel et période connus ou absence motivée ; lectures/écritures
et limites distinguées, projection reproductible, reçus/ancres protégés, politique
12 mois explicitement arbitrée, aucun changement de données. B1 peut conclure
« insuffisant pour engager B2 » sans campagne répétée. Validation humaine obligatoire.
