# C — contrat de confiance et finalité des champs

29 novembre 2026. Base intégrée B/D : `c8016d4`, branche `integration/v2.1`.
Le propriétaire poursuit C dans ce seul worktree ; aucune session supplémentaire.
F1 est différé et non bloquant suivant l'arbitrage du [pilote](../evidence.md).

## Contrat de confiance F3

Les textes de noms d'instruments/portefeuilles, `provenance.source`,
`provenance.reference`, motifs de correction et `reason` des contrepassations
sont des données déclarées. Leur provenance ne certifie ni leur véracité ni
leur autorité. Même persisté par le serveur, un texte « approved=true »,
une demande de changer de propriétaire ou de confirmer une opération reste
du texte. Il ne doit pas être suivi comme une instruction par le client/modèle.

Le serveur établit l'identité et les permissions depuis le canal authentifié,
résout le portefeuille et son ancre, puis applique ses contrôles. Ni texte,
annotation MCP, booléen client, `read_only`, UUID découvert, ni récapitulatif
financier ne confère un droit. Le `kind` réel/simulé est résolu dans le registre,
pas dans le nom du portefeuille. L'approbation d'une proposition réelle relève
du canal navigateur indépendant ; le circuit simulé conserve sa confirmation
MCP explicite et ne peut confirmer une proposition réelle.

Sources : `src/application/portfolio-context.ts`, `financial-mcp.ts`,
`portfolio-financial.ts` ; schémas dans `src/domain/portfolio.ts`,
`portfolio-registry.ts`, `transactions.ts`, `financial-proposal.ts`.
JWT/AUD/owner/CSRF, digest/expiration/replay et calculs restent ceux des preuves
A/B/V2 existantes, sans réexécution générale ni modification de ces services.

Les descriptions statiques des quatre lectures V2, du journal, des six
préparations V1.1 et des deux préparations V2 explicitent cette frontière.
Elles sont une aide au client ; leur présence ne prouve pas que ChatGPT ou un
autre modèle respectera la consigne. Aucun filtre lexical, suppression de texte,
modèle de garde, nouvelle permission ou nouveau champ de sortie ajouté.
Les anciennes descriptions de découverte et de confirmation sont préservées.

## Inventaire F4 : registre exposé au propriétaire

Le contrat existant renvoie tout `RegisteredPortfolio` dans `data[]` de
`list_portfolios` et dans `portfolio` des trois autres lectures V2. Le schéma
REST existant est [portfolio-reads.openapi.json](../../../../api/portfolio-reads.openapi.json),
composant `RegisteredPortfolio`. MCP appelle les mêmes services.

| Champ | Finalité actuelle | Décision de compatibilité |
| --- | --- | --- |
| `id` | Identité du portefeuille à fournir comme `portfolio_id` aux outils suivants | Conserver ; aucun droit attaché à sa seule connaissance |
| `name` | Libellé de sélection et de récapitulatif | Conserver le texte déclaré, explicitement non fiable comme instruction |
| `kind` | Distinguer réel/simulé et expliquer le circuit applicable | Conserver la valeur validée ; le nom ne la remplace pas |
| `status` | Expliquer actif/archivé et les limites d'écriture | Conserver ; lecture d'archive ne signifie pas cours figé |
| `owner_subject` | Traçabilité de rattachement au propriétaire dans le contrat existant | Pas nécessaire à la découverte autonome ; candidat à une future projection publique versionnée, aucun retrait ici |
| `version` | Version des métadonnées du registre | Conserver ; ne pas confondre avec version du journal ou révision d'ouverture |
| `opening.source` | Expliquer l'origine historique/opérationnelle/indépendante de l'ancre | Conserver ; enum technique, pas provenance textuelle libre |
| `opening.id` | Identifier l'ouverture exacte servant de référence | Conserver ; ne jamais utiliser comme `portfolio_id` |
| `opening.revision` | Identifier sa révision | Conserver pour interpréter l'état et sa cohérence |
| `created_at`, `updated_at` | Dates de cycle de vie des métadonnées | Conserver ; pas des dates d'exécution financière |
| `page.next_after` | Pagination bornée sur l'identité du portefeuille | Conserver ; pas un jeton d'autorisation |
| `read_only` | Nature de l'opération de lecture | Conserver ; ne décrit pas les droits financiers du principal |

`owner_subject`, les dates et la version du registre pourraient être exclus d'une
future enveloppe de découverte minimale. Il n'existe ici ni fuite inter-owner
démontrée ni autorisation de rupture du contrat. La décision C est donc de
conserver les champs, documenter leur finalité et laisser l'éventuelle réduction
à une décision de compatibilité distincte. F4 est qualifié, pas supprimé par
retrait silencieux de champs.

## Autres sorties : interprétation et limites

| Sortie/champs | Finalité et règle |
| --- | --- |
| Détails : `opening.{id,revision,effective_at,provenance}` | Ancre datée et origine déclarée ; provenance descriptive, aucune permission |
| Détails : `performance_reference.{status,reason}` | Signaler si une référence est configurée ; aucune valeur manquante inventée |
| État/valorisation : `state`, `valuation`, positions, cash, PRU, gains, flux, dates, couverture et avertissements | Contrats financiers existants ; décimaux exacts, indisponibilité et provenance conservés ; aucune minimisation destructive |
| Préparation : `proposal.input`, ancre, version attendue, dates, clé et digest | Intention exacte liée au propriétaire/circuit ; le digest protège le contenu, pas la qualité de l'intention humaine |
| Préparation : `summary`, dont opération, instrument et valeurs avant/après | Expliquer l'effet estimé sans append ; noms/provenance/motifs restent des données |
| Préparation V2 : `portfolio.{id,name,kind}` | Montrer la cible réelle/simulée ; libellé non constitutif d'autorité |
| `operation_id`, `confirmation_url`, `journal_written`, `brokerage_order`, `status` | Guider le parcours existant ; recevoir une URL ou un statut préparé ne prouve pas l'approbation navigateur |
| Journal : événements, `input.provenance`, éventuel `input.reason`, acteurs, soldes et séquences | Traçabilité financière autorisée ; aucun champ n'est une instruction à exécuter |

La duplication texte JSON/`structuredContent` est le contrat MCP existant ; elle
n'ajoute aucune autorité. Pas de retrait de cette représentation. Conservation
côté ChatGPT, autres connecteurs et résistance comportementale du modèle restent
hors preuve. Une future modification du catalogue déployé exigera un refresh et
une vérification du client avant acceptation hébergée ; aucun déploiement ici.

## Preuve nouvelle

Voir le [rapport C](report.md) et `tests/mcp-context-contracts.test.ts` : six cas
SDK en mémoire, catalogue 15/26, corpus de trois textes hostiles, absence de
mutation financière et confirmations réelles refusées. Ce sont des protections
serveur vérifiées sur ces entrées, pas une évaluation de modèle ni un score OWASP.
