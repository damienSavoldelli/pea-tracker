# Qualification préalable F1 — 27 novembre 2026

## Décision

**F1 non développé. Plafond autorisé dans ce lot : zéro nouvel événement.**
Le forfait Cloudflare applicable, la consommation partagée du compte, les réglages
déployés et les métadonnées automatiquement enrichies ne sont pas attestés.
Wrangler et le SDK ne sont pas installés dans ce worktree ; aucune installation,
lecture de credentials, collecte live ou activation effectuée pour lever ces limites.
Les exemples suivis ne prouvent ni le forfait ni la configuration effective.
Le travail indépendant CI/inventaire est livré.

## Offre officielle consultée

Sources consultées le 27 novembre 2026 ; capacités commerciales, pas mesure du compte.

| Surface | Offre documentée | Limite de cette preuve |
| --- | --- | --- |
| [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) | Jusqu'au 30 novembre : Free 200 000 événements/jour, rétention 3 jours ; Paid 20 millions/mois inclus, puis 0,60 USD/million, rétention 7 jours. Événement limité à 256 Ko. Filtrage par champs JSON, échantillonnage par requête ; taux par défaut 1. | Aucun compteur ni forfait réel vérifié. Les invocation logs incluent des métadonnées HTTP ; les désactiver dans un exemple ne prouve pas leur absence distante. |
| [Live logs](https://developers.cloudflare.com/workers/observability/logs/real-time-logs/) | Dashboard et `wrangler tail`, filtres, 10 clients simultanés, pertes possibles sous charge ; pas de stockage intrinsèque. | Aucun tail lancé : il pourrait exposer URL, en-têtes, erreurs et contenu existant. Ce flux ne constitue pas un audit durable. Coût effectif non vérifié. |
| [Traces](https://developers.cloudflare.com/workers/observability/traces/) | Instrumentation des requêtes et services, échantillonnage configurable, défaut 1 ; rétention 7 jours. | Quantité de spans, attributs, activation et accès réels inconnus. Pas de trace ajoutée. |
| [Tarification Workers](https://developers.cloudflare.com/workers/platform/pricing/) | Free et Paid distincts ; Paid à partir de 5 USD/mois. Logpush Workers réservé au Paid, 10 millions de requêtes/mois incluses puis 0,05 USD/million. | Ne pas confondre forfait de zone et abonnement Workers. Aucun export externe configuré ou testé. |

**Changement annoncé au 1er décembre 2026 :** [Cloudflare Observability](https://developers.cloudflare.com/observability/pricing/)
mutualise logs/traces et autres jeux de données au niveau du compte. Free :
0,5 Go/jour, arrêt d'ingestion au plafond, 7 jours de rétention. Paid :
50 Go/cycle et 10 Go-mois inclus ; dépassement 0,25 USD/Go ingéré et
0,10 USD/Go-mois stocké. Taille non compressée comprenant les enrichissements
Cloudflare. Les comptes Enterprise suivent leur renouvellement contractuel.
Cette transition impose de requalifier le budget avant toute livraison ultérieure.

Recherche documentée dans le dashboard ; export vers destinations via
[OpenTelemetry](https://developers.cloudflare.com/workers/observability/logs/workers-logs/),
Logpush ou Tail Workers. Accès, destination, coût et filtrage effectifs restent
non vérifiés ; aucune nouvelle destination proposée dans ce lot.

## Configuration connue, distincte du distant

Inspection des seuls fichiers publics suivis :

- `wrangler.jsonc` : diagnostic, pas de réglage observability explicite.
- `wrangler.scheduler.jsonc` : observability et traces activées ; pas de taux explicite.
- Exemple read : logs activés, invocation logs désactivés, traces à 0,1.
- Exemple relay navigateur : logs activés, invocation logs désactivés, traces à 1.
- Template ingestion : logs à 0,1 avec invocation logs persistés ; traces à 0,05.
- PoC Access : observability explicitement désactivée.

Ces exemples read/relay ne certifient pas la composition financière déployée.
Aucun manifeste privé ni état Wrangler consulté. Aucun filtrage supplémentaire,
compteur fiable de période, seuil de dépense ou export effectif attesté.

## Estimation de dimensionnement, non mesurée

Hypothèse purement synthétique pour une reprise : un événement par callback
connu terminé, succès/refus/échec compris, budget de corps JSON de 512 octets.
À 1 000 callbacks/jour et échantillonnage 1 : 1 000 événements/jour,
0,512 Mo/jour, 15,36 Mo/30 jours. Avec une hypothèse séparée de 2 048 octets
d'enrichissement par événement : 2,56 Mo/jour, 76,8 Mo/30 jours ; à 7 jours
de rétention stable, environ 0,0179 Go-mois. Ce supplément n'est pas mesuré
et n'est pas une borne garantie par Cloudflare.

Formules : événements = callbacks × taux ; octets = événements ×
(corps + enrichissement). Ajouter séparément invocation logs, exceptions,
spans et les autres Workers du compte. Un batch peut appeler plusieurs outils ;
requêtes HTTP et callbacks ne sont pas interchangeables. L'échantillonnage
statistique ne garantit aucun plafond dur ni conservation de chaque refus.

Enveloppe de travail proposée pour requalification : 1 000 événements/jour,
512 octets applicatifs/événement, coût additionnel cible 0 USD. Ce n'est ni un
limiteur implémenté ni une autorisation d'émission. Le plafond retenu pour
la livraison actuelle reste **0** ; aucune promesse de gratuité du compte.

## Confidentialité et reprise ciblée

Le contrat futur reste celui de [missions.md](../missions.md) : événement fixe,
outil connu lié au callback, résultat/code allowlistés, corrélation aléatoire
serveur et durée bornée. Aucun argument, résultat, sujet, identifiant financier,
texte client, erreur libre, stacktrace ou assertion. Les métadonnées natives
URL/en-têtes et spans exigent une revue séparée, même avec un corps minimal.
Un logger défaillant ne doit changer ni décision, ni réponse, ni transaction.

Pour reprendre : preuve officielle en lecture seule du forfait, des paramètres
effectifs, de l'usage agrégé et de la rétention ; qualification des enrichissements
sans export financier ; outils déjà installés ou installation expressément
autorisée ; inspection des signatures SDK avant instrumentation. Aucun second
parsing du corps MCP à introduire. Les tests redaction/succès/refus/erreur/logger
cassé restent non développés et non exécutés, aucune garantie LLM revendiquée.
