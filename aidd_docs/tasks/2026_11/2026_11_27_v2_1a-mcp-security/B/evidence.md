# B — frontières et preuves

Qualification locale du 27 novembre 2026. Base A : `07963e4aec66dea170563f7278e93068112b7468`, confirmée explicitement par le propriétaire puis comparée à HEAD avant modification. Branche `feat/v2.1b-mcp-boundaries`, worktree `/Users/damiensavodelli/Documents/www-dev/pea-tracker-v2.1b`, initialement propre.

## Méthode et périmètre

Lecture ciblée du [cadrage](../phase-1.md), des [références figées](../references.md), du [rapport A](../security.md), de la [matrice](../owasp-matrix.md), des [frontières](../trust-boundaries.md), des [missions](../missions.md) et de l'[allowlist](../ownership.json). Aucun audit A ni test acquis rejoué. Les références documentaires sont celles de A ; aucune nouvelle consultation distante, aucun quota de logs/API du compte consommé.

Seuls les deux comportements ci-dessous justifient de nouvelles assertions : l'erreur arbitraire d'un repository à travers le transport MCP et les claims de privilège visant spécifiquement l'authentificateur financier. Les tests existants de scopes du PoC ne prouvent pas ce second cas financier.

## Preuves réutilisées et vérification du code local

| Risque / invariant | Sources locales examinées | Portée de la preuve acquise, non réexécutée |
| --- | --- | --- |
| MCP01 : refus d'auth sans assertion, sujet ni erreur amont dans le diagnostic | `src/adapters/auth/access-jwt.ts`, `tests/auth.access-service.test.ts` (diagnostics fixes), `tests/financial-mcp.test.ts` (financial Worker logs fixed authentication rejection codes) | Codes fixes ; JWKS indisponible échoue fermé. Le test Worker historique utilise D1 : lecture du test uniquement dans B. |
| MCP02 : droits attribués par le serveur, ingestion séparée | `src/adapters/auth/financial-access.ts`, `src/adapters/auth/access-service-authenticator.ts`, `tests/auth.access.test.ts`, `tests/auth.access-service.test.ts` | PoC : claims admin ignorés ; machine : `quotes:ingest` seulement, identité signée distincte. B ajoute le cas spécifique financier ci-dessous. |
| MCP07 : signature, issuer, dates, propriétaire, audience exacte ou paire connue explicitement activée | `src/adapters/auth/access-jwt.ts`, `src/adapters/auth/financial-access.ts`, `tests/financial-mcp-audience-policy.test.ts` | Audience MCP seule ou paire connue dans les deux ordres ; audiences étrangères/dupliquées et mauvaises identités refusées ; aucune admission de la paire côté navigateur. |
| MCP02/MCP07 : propriétaire et permission de la ressource | `src/application/portfolio-context.ts`, `tests/portfolio-reads.test.ts`, `tests/financial-mcp.test.ts` | Résolution serveur du propriétaire, lecture préalable et permission write/approve distincte ; les UUID client ne confèrent aucun droit. |
| MCP02/MCP07 : approbation indépendante d'une intention exacte | `src/entrypoints/financial-approval-relay.ts`, `src/application/financial-mcp.ts`, `tests/financial-mcp.test.ts` (requires a separately authorized approver ; refuses changed content ; requires a protected-page nonce) | AUD navigateur stricte, refus Bearer/service, Origin et CSRF, digest/expiration/consommation. Un booléen client ne remplace pas l'approbation. Ces scénarios ne sont pas rejoués. |
| Borne de transport déjà acquise | [Preuve A](../security.md), SDK épinglé 1.32.2 | 4 Mio, batch 100, deux refus 413 acquis (longueur déclarée et flux). Aucun nouveau parseur ni nouveau probe ; pas de nouvelle mesure de capacité. |

## Nouveaux contrôles déterministes

Fichier : `tests/mcp-security-boundaries.test.ts`, trois cas pour deux comportements.

1. **Non-divulgation MCP01, deux variantes.** Un repository d'instruments en mémoire rejette la lecture avec soit une exception contenant un marqueur de faux secret, soit un `ApplicationError` à code fixe avec ce marqueur dans ses détails. Le vrai client SDK appelle `list_instruments` via le transport SDK et `createApp`, avec un fetch intégralement en mémoire. La réponse est exactement `internal_error`, sans détails ; toutes les réponses HTTP capturées et les arguments console log/info/warn/error/debug sont contrôlés. Le repository a bien été appelé une fois. Les captures restent uniquement en mémoire, le client est fermé et les spies restaurés.
2. **Non-autorisation MCP02/MCP07, un cas.** Des JWT synthétiques signés par les clés éphémères de fixture, avec propriétaire valide, revendiquent write/approve/admin/ingest ainsi que des booléens d'approbation et d'activation. Avec écritures désactivées côté serveur, MCP reste aux trois lectures et le navigateur est refusé. Avec écritures activées côté serveur, MCP reçoit exactement les quatre permissions prévues, sans approve/admin/ingest ; l'AUD navigateur reçoit exactement read/approve. Le fetch JWKS est une fixture en mémoire. Ce test porte sur les permissions attribuées ; il ne constitue pas une nouvelle preuve d'append ni d'approbation financière.

Commandes exécutées :

| Commande | Résultat |
| --- | --- |
| `npm ci` | 168 packages installés dans ce seul worktree après autorisation explicite ; package.json et package-lock.json inchangés. |
| `node node_modules/vitest/vitest.mjs run tests/mcp-security-boundaries.test.ts` | 1 fichier, 3/3 cas réussis, 602 ms indiquées par Vitest. |
| `node node_modules/typescript/bin/tsc --noEmit` | Code de sortie 0. Compilation seule ; aucune ancienne suite exécutée. |

## Cycle de vie des assertions et limites

| Étape | Contrôle local identifié | Ce que B ne vérifie pas |
| --- | --- | --- |
| Émission et transmission | Managed OAuth/Access délégué ; le Worker vérifie l'assertion via JWKS configuré ; pas de clé privée de production dans les fixtures | Émission, consentement et politiques réelles du compte ; pas de credential réel lu. |
| Validation et utilisation | Algorithme/issuer/audience/dates/sujet validés ; permissions serveur ; navigateur et machine distincts | Scénarios hébergés multi-identité négatifs, comportement de l'edge et configuration distante actuelle. |
| Erreurs et diagnostics | Codes de refus fixes acquis ; nouvelle vérification de l'erreur applicative MCP avec marqueur synthétique | Logs plateforme, autres outils et autres exceptions non couverts par ces trois cas ; aucun diagnostic ne certifie tous les chemins. |
| Rotation et révocation | Le code JWKS borne cache/cooldown ; tests synthétiques existants de rotation et de retrait d'identité machine consultés | Rotation/révocation opérationnelle, invalidation d'un jeton déjà émis et délais effectifs de propagation restent non vérifiés. Aucun changement proposé ou effectué sur le compte. |
| Conservation | Captures synthétiques seulement en mémoire dans les nouveaux tests | Rétention/coûts/capacités Cloudflare et options GitHub à qualifier par D ; aucun résultat de D présumé acquis. Conservation côté ChatGPT non attestée. |

Aucune écriture D1, même locale ; aucun fournisseur, transaction financière, service distant, déploiement, configuration Access/OAuth ou nouvelle infrastructure sollicité. L'installation npm autorisée est distincte des tests : les tests n'utilisent aucun réseau. Aucun changement applicatif requis par les résultats.

Ces tests prouvent des réponses et décisions serveur pour les entrées synthétiques définies ; aucune évaluation comportementale LLM n'a été menée. Ils ne prouvent pas l'immunité à l'injection, la cohérence de l'intention humaine ni la sécurité universelle. Pas d'objectif 10/10 OWASP.

La cartographie locale des frontières reprend A ; elle n'est pas un inventaire des déploiements distants. L'inventaire des compositions et la qualification des services restent au lot D.
