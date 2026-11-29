# Compte rendu — D, reprise du 27 novembre 2026

## Identité

- Statut : **partiel, F1 bloqué par une preuve opérationnelle manquante**.
- Branche : `feat/v2.1d-mcp-observability`.
- Worktree : `/Users/damiensavodelli/Documents/www-dev/pea-tracker-v2.1d`.
- SHA initial commun : `07963e4aec66dea170563f7278e93068112b7468`.
- SHA de reprise : `46b29fdd20124b08fbdc24629e6cbcd2e8e4f5c6`.
- SHA final : celui du commit contenant ce rapport, restitué après commit.
- Temps actif : non mesuré.

## Livré et testé

Installation autorisée de 168 paquets par `npm ci --ignore-scripts --no-audit --no-fund`.
Manifestes et lockfile inchangés. Correction de l'échec TS2591 : le test de
politique CI passe de .ts à .mjs, sans ajouter de dépendance ou modifier tsconfig.
Le workflow référence le nouveau chemin et `node --test`.

- `npm run typecheck` : sortie 0 après correction.
- `node --test tests/mcp-security-ci.test.mjs` : **5/5**.
- `node node_modules/vitest/vitest.mjs run tests/mcp-security-ci.test.mjs tests/v2-integration.test.ts` :
  **6/6**, mêmes cinq contrôles et un scénario SDK/mémoire existant.
- Les cinq acquis statiques sont conservés ; leur reprise est justifiée par le
  changement de format et la première qualification du job avec dépendances.
- Aucun test B relancé ; aucun adaptateur applicatif ou wrapper modifié.
- Linux préparé, **non exécuté**. Aucun push/dispatch ; la prochaine publication
  de cette branche pourra déclencher le workflow automatiquement.

## Qualification externe et blocage

Wrangler officiel authentifié ; déploiement financier actuel et version V2.0
cohérents avec les preuves acquises. Ces commandes ne donnent ni l'offre/usage
du compte ni les réglages observability effectifs. Pas de secret extrait,
requête financière, tail ou modification distante.

Le dashboard est inaccessible : hôte navigateur indisponible et contrôle natif
non autorisé. Il faut les trois relevés du [budget](logging-budget.md) :
offre Workers, réglages logs/traces effectifs, consommation/limites/rétention.
L'installation n'est plus bloquante. Les tarifs publics ne prouvent pas la gratuité.
F1 reste non développé et non testé ; coût réel non établi, plafond nouvel
événement zéro. Reprendre F1 seulement après validation des relevés.

## Fichiers et intégration

Depuis le checkpoint : workflow corrigé ; test CI renommé ; preuves, budget,
inventaire et rapport D actualisés ; revue ciblée dans D/review.md. Les documents
GitHub natif acquis ne sont pas réaudités. Aucun changement des fichiers communs
du pilote, de B/C, d'auth, des calculs, migrations, collector ou bindings.
Voir [preuves](evidence.md) pour commandes, incidents et limites précises.

Recommandation : F2 **intégrable localement**, sous réserve de l'exécution Linux
ultérieure autorisée ; D **non clôturable tant que F1 reste requis et bloqué**.
C doit recevoir cette limite, pas une promesse de télémétrie déjà implémentée.
Aucun conflit de fichiers observé dans le diff D ; pas de preuve d'intégration
des autres branches. Risques résiduels : télémétrie absente, contexte enrichi
Cloudflare non qualifié, inventaire distant seulement partiel, Linux non exécuté,
options GitHub détaillées et comportement LLM non vérifiés.

Aucun push, merge, amend, rebase, tag, release, déploiement, écriture D1 ou
changement Access/OAuth. Le commit local conserve le travail indépendant validé ;
il ne signifie pas acceptation ni clôture de F1.
