# Compte rendu — lot B

## Identité

- Mission V2.1B — frontières et preuves : terminée dans le périmètre local autorisé.
- Branche : `feat/v2.1b-mcp-boundaries`.
- Worktree : `/Users/damiensavodelli/Documents/www-dev/pea-tracker-v2.1b`.
- SHA initial commun : `07963e4aec66dea170563f7278e93068112b7468`, confirmé par le propriétaire et comparé à HEAD avant modification.
- SHA final : commit contenant ce rapport ; SHA communiqué après commit dans la restitution, sans autoréférence.
- Temps actif : non mesuré. La durée Vitest ne mesure pas le temps actif de mission.

## Périmètre et résultat

Objectif satisfait : preuves MCP01/MCP02/MCP07 cartographiées, sans refonte d'auth, scopes ni approbation. Deux comportements nouveaux vérifiés en trois cas synthétiques ; aucune modification applicative nécessaire. Voir [méthode, preuves et limites](evidence.md).

| Fichier créé | Finalité |
| --- | --- |
| `tests/mcp-security-boundaries.test.ts` | Non-divulgation d'erreurs MCP (deux variantes) ; non-élévation par claims financiers signés (un cas). |
| `B/evidence.md` dans ce dossier de mission | Sources locales, cycle de vie des assertions, preuves acquises réutilisées et limites. |
| `B/report.md` dans ce dossier de mission | Restitution pour intégration pilote. |

- Développé : tests et documentation seulement.
- Testé localement : trois nouveaux cas et compilation TypeScript réussis.
- Vérifié sur service externe : aucun contrôle de service ; seul npm ci explicitement autorisé pour l'outillage local.
- Non vérifié : rotation/révocation réelle, scénarios négatifs hébergés, réglages Access et logs plateforme.
- Tests déterministes des protections serveur uniquement ; aucune évaluation LLM réelle.
- Inventaire local des frontières repris de A ; aucun inventaire distant effectué. Compositions, déploiements, capacités/coûts/rétention et GitHub restent à D.

## Vérifications

| Commande exacte | Pourquoi nécessaire | Résultat / nombre de cas | Limites |
| --- | --- | --- | --- |
| `git branch --show-current` | Vérifier la branche autorisée | `feat/v2.1b-mcp-boundaries` | Local seulement. |
| `git rev-parse HEAD` | Comparer à la base A confirmée | SHA initial ci-dessus avant modification | Pas de lecture distante. |
| `git status --short` | Vérifier le worktree initial | Propre | Aucun changement d'une autre mission. |
| `npm ci` | Outillage absent ; installation explicitement autorisée | 168 packages installés ; manifestes/lockfile inchangés | Ce seul worktree ; aucun upgrade. |
| `node node_modules/vitest/vitest.mjs run tests/mcp-security-boundaries.test.ts` | Nouveaux comportements seulement | 3/3 réussis, un fichier, 602 ms | Mémoire uniquement ; aucun D1/réseau ; pas de preuve LLM. |
| `node node_modules/typescript/bin/tsc --noEmit` | Vérifier les nouveaux tests dans les types du projet | Sortie 0 | Aucune ancienne suite exécutée. |
| `git diff --check` | Contrôler les modifications suivies | Sortie 0 | Les trois créations sont revues intégralement puis contrôlées dans l'index. |

Preuves réutilisées sans réexécution : signature/issuer/dates/owner, audiences et paire MCP connue, séparation navigateur/ingestion, isolation propriétaire, CSRF/nonce/digest/expiration/consommation, diagnostic d'auth fixe, borne SDK 4 Mio/batch 100 et les deux refus 413 de A. Références précises dans [evidence.md](evidence.md).

Contrôle final : revue complète des trois fichiers candidats et du snapshot indexé, contrôle whitespace, allowlist B et confidentialité avant commit. Les marqueurs, identités, clés éphémères et jetons du test sont exclusivement synthétiques ; aucun jeton signé ou log brut sauvegardé. Aucun fichier applicatif, workflow, lockfile, matrice, README, roadmap, mémoire commune ou wrapper D modifié.

## Intégration pilote

- Recommandation : intégrable dans le périmètre B ; aucun GO de production implicite.
- Dépendances : D pour télémétrie/CI et qualification externe ; C pour contrat des sorties/contexte. Aucun changement de wrapper requis par B.
- Conflits : aucun constaté sur la base commune ; aucune modification de fichier partagé autorisée. Le pilote doit rejouer les trois nouveaux cas après intégration des wrappers D, car la réponse et les logs traversent ceux-ci.
- Risques résiduels : services externes et comportement LLM non vérifiés ; les trois cas n'établissent pas une non-divulgation de tous les chemins. Aucun score 10/10 revendiqué.
- Commit local : celui contenant ce rapport ; état final et SHA restitués après commit. Aucun amend, push, merge, rebase, tag ou release réalisé.
