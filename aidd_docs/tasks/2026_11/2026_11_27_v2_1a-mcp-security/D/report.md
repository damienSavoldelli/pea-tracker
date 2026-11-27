# Compte rendu — D

## Identité

- Mission / statut : **partiel** ; F2 préparé et contrôlé statiquement,
  inventaire et qualifications livrés ; F1 bloqué par ses prérequis.
- Branche : `feat/v2.1d-mcp-observability`.
- Worktree : `/Users/damiensavodelli/Documents/www-dev/pea-tracker-v2.1d`.
- SHA initial commun : `07963e4aec66dea170563f7278e93068112b7468` ; confirmé
  par le propriétaire et vérifié avant modification.
- SHA final : commit contenant ce rapport, communiqué après commit dans la restitution.
- Temps actif : non mesuré.

## Périmètre et résultat

- Qualification préalable : [logging-budget.md](logging-budget.md). Sources
  officielles consultées le 27 novembre 2026 ; offre générique et configuration
  publique distinguées de l'état effectif inconnu. Transition tarifaire annoncée
  au 1er décembre ; aucune mesure réelle ni garantie de gratuité. Estimation
  synthétique à 1 000 événements/jour ; plafond de livraison retenu **zéro**.
- F1 non développé/testé : forfait, paramètres, enrichissements et usage partagé
  non attestés, SDK/Wrangler absents. Les critères redaction, succès/refus/erreur,
  logger cassé restent non satisfaits ; aucun test factice pour leur attribuer
  une couverture. Aucun adaptateur applicatif modifié.
- F2 : `.github/workflows/mcp-security-validation.yml`, workflow V2.1 synthétique,
  Actions épinglées, `contents: read`, sans secret, fournisseur, déploiement ou D1.
  Installation figée prévue en runner futur, pas réalisée localement.
- `tests/mcp-security-ci.test.ts` : cinq contrôles statiques, exécutables avec
  Node disponible sans installation et enregistrables aussi sous Vitest.
- [native-security-options.md](native-security-options.md) : comparaison GitHub
  et gestionnaires présents, décision de ne pas ajouter de scanner. API GitHub :
  dépôt public ; secret scanning/push protection activés, security updates
  Dependabot désactivées ; autres réglages non déduits de ces états.
- [inventory.md](inventory.md) : compositions locales et frontières ;
  inventaire des déploiements exposés explicitement non vérifié.
- [evidence.md](evidence.md) : méthode, commandes, résultats et limites.

Développé/testé localement : préparation workflow et ses contrôles statiques.
Vérifié sur service externe : sous-ensemble des métadonnées GitHub, documentation
officielle des offres. Non vérifiés : compilation, exécution Vitest/Linux du job,
forfait/compteurs/rétention effectifs Cloudflare, déploiements et clients.
Aucun test serveur ou comportemental LLM nouveau exécuté ; les contrôles CI
ne prouvent ni protections métier, ni immunité LLM, ni couverture OWASP complète.

## Vérifications

| Commande exacte | Pourquoi nécessaire | Résultat / nombre de cas | Limites |
| --- | --- | --- | --- |
| `node --experimental-strip-types --test tests/mcp-security-ci.test.ts` | Contrat du nouveau workflow | **5 passés**, zéro échec | Statique ; Node v22.14.0, sans dépendances |
| `gh api repos/damienSavoldelli/pea-tracker --jq '{visibility, archived, security_and_analysis}'` | Distinguer offre et réglages natifs | Lecture officielle réussie après reprise réseau autorisée | Aucun état d'alerte, graphe ou règle de branche déduit |
| `git diff --check` | Whitespace des changements suivis | Passé avant staging | Nouveaux fichiers contrôlés dans le snapshot indexé final |

Contrôle documentaire exécuté avec Python standard : cinq documents, zéro lien
local cassé. Recherche de motifs de clés privées, tokens GitHub et JWT limitée
aux sept candidats : aucune correspondance ; ce résultat ne certifie pas
l'historique Git ni les services externes. Revue de contenu des sept fichiers,
périmètre exclusif D et contrôle final du diff indexé avant commit.
Les résultats finaux du contrôle et le SHA sont restitués après commit ; aucune
auto-référence de hash inscrite ici. Le diff est le patch du commit contenant ce
rapport, consultable avec `git show --format=fuller HEAD` après ce commit.

Preuves acquises réutilisées sans relance : audit A, borne SDK, autorisation,
journal, intégration Linux V2 ; références exactes dans [evidence.md](evidence.md).
Pas de régression applicative locale justifiée : aucun code applicatif modifié.

## Intégration pilote

- Recommandation : **intégrable comme livraison partielle**, sans fermer F1 ni
  déclarer la CI validée sous Linux. F2 n'est pas une nouvelle gate distante
  obligatoire tant que le pilote n'en a pas vérifié l'exécution et les règles.
- Dépendances : requalification officielle Cloudflare et outillage disponible
  avant F1 ; installation CI et lancement futurs à distinguer de cette validation.
- C : adaptateurs inchangés ; aucune évolution de signature ou de contrat issue
  de D à intégrer. Ne pas présenter l'événement minimal comme implémenté.
- Conflits : aucun observé dans ce worktree ; aucun fichier B/C/commun modifié.
  Sept nouveaux fichiers exclusivement D ; intégration future à arbitrer par le pilote.
- Surfaces inchangées : auth/Access/OAuth, calculs, migrations, collector,
  scheduler/bindings, lockfiles/dépendances, README/roadmap/mémoire/matrice/prompts.
- Risques résiduels : absence de télémétrie par outil, visibilité des logs natifs,
  déploiements/clients externes, état des alertes et compatibilité du job non
  vérifiés. Aucun secret ou donnée financière utilisé dans les contrôles.
- Commit local autorisé uniquement ; aucun push, merge, amend, rebase, tag,
  release, installation, écriture D1 ou changement distant réalisé.
