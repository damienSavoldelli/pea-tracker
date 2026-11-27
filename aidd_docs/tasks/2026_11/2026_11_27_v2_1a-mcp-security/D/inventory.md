# Inventaire local — 27 novembre 2026

Snapshot de départ `07963e4aec66dea170563f7278e93068112b7468`.
Inventaire des compositions suivies, obtenu par lecture de leurs sources et
manifestes publics. Ce tableau n'est pas un inventaire de déploiements exposés.

| Composition suivie | Source / manifeste public | Frontière et données |
| --- | --- | --- |
| Diagnostic | `src/index.ts`, `src/app.ts`, `wrangler.jsonc` | `createApp()` sans services financiers ni authentification injectés ; MCP diagnostic séparé. Aucun binding D1 dans le manifeste racine. `workers_dev` activé seulement pour l'environnement dev déclaré. |
| PoC Access | `src/entrypoints/access-poc.ts`, `tests/fixtures/wrangler.oauth-poc.jsonc` | Instruments synthétiques en mémoire ; owner Access requis ; pas de portefeuille/D1. Manifeste PoC avec observability désactivée. Présence locale ≠ exposition réelle. |
| PoC OAuth historique | `src/entrypoints/oauth-poc.ts`, `src/protected-app.ts` | Instruments synthétiques en mémoire et vérificateur historique séparé. Ne constitue pas le chemin propriétaire approuvé actuel ; aucun changement OAuth. |
| Lecture Access | `src/entrypoints/access-read.ts`, exemples read local/remote | Instruments/cotations D1, lectures portefeuille optionnelles ; allowlist REST/MCP, mutations absentes. Paramètres owner vérifiés par l'application. Exemple remote désactivé et incomplet ; aucune adresse réelle inventoriée. |
| Composition financière | `src/entrypoints/access-financial.ts` | D1, registre, journal, lectures et préparations/confirmations MCP ; permissions et approval navigateur distincts. Remplacement de composition du Worker financier, pas de l'ingestion. Aucun manifeste privé ouvert. |
| Relay navigateur | `src/entrypoints/financial-approval-relay.ts`, exemple relay | Service binding vers le financier, chemins/méthodes/Origin bornés ; assertion navigateur toujours vérifiée par le financier. Aucun MCP générique ni permission accordée par le binding seul. |
| Ingestion | `src/entrypoints/access-collector.ts`, `src/collector-app.ts`, exemples collector | Service Auth et grants dédiés, écriture de cotations D1 ; aucune permission owner ou approbation financière. Template ≠ réglages distants. |
| Scheduler | `src/entrypoints/scheduler.ts`, `wrangler.scheduler.jsonc` | Dispatch GitHub et ledger Durable Object, sans journal financier ; observability déclarée. Non modifié ni lancé. |
| Fixtures natives/HTTP | `tests/fixtures/oauth-worker.ts`, `access-worker.ts`, manifestes locaux et aides sous `tests/helpers/` | Compositions de test séparées ; certaines peuvent écrire D1. Aucune exécutée pendant D. Le scénario CI sélectionné emploie `portfolioFixture('memory')`, pas D1. |

Le collector Python est un consommateur/fournisseur d'ingestion séparé,
pas un serveur MCP. Les workflows collector/monitor existants ne sont pas modifiés.
Le nouveau workflow D n'appelle ni ces workflows, ni fournisseur financier,
ni API Cloudflare ; les accès réseau futurs sont ceux des Actions et de npm.

## Déploiements et clients

**Inventaire distant non vérifié.** Aucun appel Cloudflare, tail, scan actif,
discovery de serveur, connexion MCP réelle ou lecture financière. Les preuves
de production antérieures restent historiques, sans nouvelle attestation.
Les noms des manifestes ne prouvent ni présence ni absence d'un déploiement.
Les serveurs configurés dans les clients ChatGPT/tiers ne sont pas inventoriés.

Pour une future vérification autorisée : liste officielle Workers du compte et
versions/déploiements via Wrangler installé ou dashboard officiel, correspondance
source/manifeste/exposition, politiques Access documentées sans secrets ; décision
propriétaire avant tout retrait. Ne pas déduire une absence de serveur fantôme
d'un simple inventaire Git. Aucun retrait ni changement distant réalisé ici.

## Reprise — inventaire distant partiel

Le 27 novembre, Wrangler officiel a confirmé que le Worker financier nominal
utilise à 100 % la version V2.0 déjà documentée. Cette seule lecture de déploiement,
complétée par versions view, ne constitue pas un inventaire exhaustif des serveurs
exposés, des routes, des réglages de logs ou des compositions du client ChatGPT.
Aucun scan, appel métier ou tail. Les inconnues précédentes subsistent pour les
autres déploiements ; aucune liste distante complète n'est revendiquée.
