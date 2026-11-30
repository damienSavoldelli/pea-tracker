# Compte rendu — lot C

Complément E du 30 novembre : les six cas C passent désormais sous Linux local
avec les seules régressions affectées ; workflow mis à jour localement pour les
sélectionner. [Preuve E et limites d'environnement](../E/report.md).
Les mentions Linux non exécuté ci-dessous décrivent le checkpoint C du 29 novembre.

## Identité et périmètre

- Date : 29 novembre 2026 ; branche effective `integration/v2.1`.
- Worktree : celui du pilote V2.1 uniquement, conformément à la consigne du propriétaire.
- Base B/D intégrée et poussée : `c8016d482cc1aa80f264295a272e802c82e0c5ec`.
- Statut : développé et validé localement ; commit et push explicitement autorisés ensuite, non déployé.
- Temps actif non mesuré ; aucun sous-agent ou deuxième session.

F3 : descriptions statiques complétées pour identifier les noms, provenances et
motifs comme données non fiables, jamais instructions/permissions/approbations.
F4 : inventaire champ→finalité et décision de conservation du contrat. Le champ
`owner_subject` n'est pas nécessaire à la découverte ; une réduction éventuelle
reste une évolution de contrat distincte, sans suppression dans C.

## Changements

- `src/adapters/mcp/portfolio-reads.ts` : consigne dans les quatre lectures V2.
- `src/adapters/mcp/financial-tools.ts` : consigne dans le journal et les six préparations V1.1.
- `src/adapters/mcp/portfolio-financial.ts` : consigne dans les deux préparations V2.
- `tests/mcp-context-contracts.test.ts` : six nouveaux cas.
- [field-purpose.md](field-purpose.md) : contrat de confiance, finalités et limites.
- `phase-3.md` : état local du lot C ; preuves du pilote actualisées séparément.

Les trois adaptateurs ne changent que les descriptions. Noms, schémas,
annotations, callbacks, digest, montants et enveloppes V1/V1.1/V2 inchangés.
Aucun nouveau champ, filtre de texte, service, événement F1 ou outil MCP.

## Commandes réellement exécutées

| Commande | Résultat et portée |
| --- | --- |
| `npm ci --ignore-scripts --no-audit --no-fund` | Installation explicitement autorisée ici : 168 paquets, sortie 0 ; aucun script/audit/upgrade |
| `git diff -- package.json package-lock.json` | Vide : manifestes et verrouillage inchangés |
| `node node_modules/vitest/vitest.mjs run tests/mcp-context-contracts.test.ts` | 6/6 réussis, 1 fichier, 507 ms indiquées ; uniquement tests C |
| `npm run typecheck` | Sortie 0, nouveaux tests et descriptions inclus |
| `git diff --check` et contrôle whitespace des nouveaux fichiers | Réussis ; diff applicatif relu, uniquement descriptions |
| Vérification des liens Markdown locaux C/pilote | Réussie ; aucun lien local manquant |

Deux cas vérifient les noms exacts et uniques 15 lectures / 26 outils complets,
les annotations, schémas de confirmation sans champ d'approbation et consignes.
Trois cas emploient des noms/provenances hostiles synthétiques : demande de
confirmation immédiate, faux approved/droit/owner, faux circuit simulé. Le SDK
lit les données intactes, retrouve un catalogue identique au cas bénin, prépare
une intention réelle intacte, puis observe le refus sans approbation, le refus
sur le circuit simulé et le refus de l'identité étrangère. L'approbation reste
prepared et le journal vide. Les quantités dépassant 2^53 et les petits décimaux
restent des chaînes exactes. Le sixième cas rejette le champ client approved
sur les confirmations V1.1 et V2 via leurs schémas MCP.

Les nouveaux tests utilisent les vrais services et transports SDK avec fetch
en mémoire ; repositories Memory et registre read-only en fixture. Aucun D1,
réseau fournisseur, token réel, configuration privée ou donnée du PEA réel.
L'installation de dépendances est distincte de l'exécution sans réseau des tests.

## Réutilisation et limites

A/B/D et leurs tests acquis ne sont pas relancés localement. Les API sont lues
dans les sources du projet ; les méthodes SDK sont exercées par les nouveaux
tests avec la version verrouillée 1.32.2. Les contrôles JWT/AUD, CSRF, expiration,
replay et calculs restent couverts par leurs preuves antérieures, non par une
nouvelle campagne C. B/D Linux réussi est lié depuis les [preuves du pilote](../evidence.md).

C n'est pas exécuté sous Linux et le workflow D ne sélectionne pas ce nouveau
fichier. Pas de preuve hébergée ou d'immunité de ChatGPT : les descriptions
informent le modèle, seuls les contrôles serveur déterministes sont testés.
F1 demeure différé et non bloquant ; qualification D des logs/GitHub réutilisée,
aucune nouvelle inspection distante. F4 n'aboutit pas à un retrait de champ.

## Suite

C est prêt pour revue du pilote et E, sous les limites ci-dessus. Le catalogue
déployé est inchangé ; refresh client nécessaire lors d'une future livraison.
Pas de conflit C/D : D n'a finalement modifié aucun wrapper. Les trois documents
de pilotage déjà modifiés avant C sont conservés sans les confondre avec un
commit B/D. Le propriétaire autorise ensuite le commit de C avec le pilotage
associé, puis le push sur `integration/v2.1`. SHA final et résultat de push
communiqués après exécution, sans autoréférence dans ce rapport.
