# Options natives et décision — 27 novembre 2026

Comparaison préalable à tout nouvel outil DevSecOps. Aucun scanner, service,
abonnement ou réglage distant ajouté ; aucun audit réseau des dépendances lancé.

## Offre et état effectif

Les [fonctions GitHub](https://docs.github.com/en/code-security/getting-started/github-security-features)
incluent gratuitement graph, alertes et mises à jour Dependabot ; certaines
fonctions Code Security/Secret Protection sont gratuites sur les dépôts publics,
payantes ou conditionnelles sur les dépôts privés d'organisation.

| Fonction | Conditions documentées | État connu pour ce dépôt |
| --- | --- | --- |
| [Dependency graph / SBOM](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-graph) | Public, privé et forks ; prise en charge selon écosystème/manifeste. | Réglage effectif et complétude npm/uv non vérifiés. La présence des lockfiles ne prouve pas le graphe distant. |
| [Dependabot alerts](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-alerts) | Dépôts personnels et organisations ; nécessite la connaissance des dépendances. | Activation et alertes non vérifiées ; aucune liste d'alertes lue. |
| Dependabot security updates | PR de correction de vulnérabilités, distinctes des alertes. | **Désactivées**, métadonnée GitHub officielle lue. |
| [Dependabot version updates](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-version-updates) | Tous les dépôts ; configuration `dependabot.yml`, PR à examiner. | Aucun fichier Dependabot trouvé dans ce snapshot ; état de la branche par défaut non inspecté. |
| [Dependency review](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review) | Public GitHub.com ; privé d'organisation sur Team avec Code Security. Vue de diff et Action de gate distinctes. | Pas de gate suivi trouvé ; disponibilité du graphe et réglage effectif non vérifiés. Pas d'Action supplémentaire introduite. |
| [Secret scanning](https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning) | Public : automatique et gratuit ; privé/interne selon Secret Protection et offre. | **Activé** ; motifs non-provider et validity checks **désactivés**. Cela ne prouve pas l'absence de secret. |
| [Push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection) | Protection utilisateur des dépôts publics distincte de celle du dépôt ; motifs supportés et possibilités de bypass. Options AI soumises à facturation spécifique. | Protection du dépôt **activée** ; bypass, motifs détaillés et protection utilisateur non inspectés. |

Lecture officielle limitée :

```sh
gh api repos/damienSavoldelli/pea-tracker --jq '{visibility, archived, security_and_analysis}'
```

Résultat : dépôt public, non archivé, états ci-dessus. Premier essai réseau sandbox
échoué, reprise avec permission réseau réussie. Aucun token, paramètre financier,
alerte brute ou secret récupéré ; aucune activation réalisée. Le forfait précis
du compte GitHub et les règles imposant les checks restent non vérifiés.

## Gestionnaires présents

- Node `v22.14.0`, npm `10.9.2` disponibles ; `npm help audit` consulté.
  `npm audit` transmet l'arbre au registre ; `npm audit signatures` vérifie les
  signatures/provenances disponibles. Aucun des deux lancé : pas nécessaire
  pour ce lot sans changement de dépendance. Ne pas employer `npm audit fix`
  sans revue, car il installe/modifie l'arbre.
- `uv help pip` consulté : `check` vérifie la compatibilité des dépendances
  installées, pas leurs CVE ; pas de sous-commande audit dans l'aide présente.
  `pip-audit` absent ; aucune installation via `uv tool run` ou autre mécanisme.
- `node_modules`, Vitest, TypeScript, Wrangler et l'environnement Python du
  collector absents dans ce worktree. Aucune installation ni modification
  d'installation partagée. Pas de preuve actuelle d'absence de CVE.

## Décision

Conserver les mécanismes natifs et la revue des manifestes/lockfiles ; aucun
outil tiers justifié pour cette mission. Pour une évolution de dépendances,
le pilote examine le diff et la vue dependency review si disponible, traite
les alertes accessibles, puis autorise séparément un audit ciblé si nécessaire.
Une absence de preuve n'autorise ni activation automatique ni upgrade de masse.

Le workflow D prépare seulement installation figée en runner éphémère,
compilation et tests synthétiques. Aucun audit réseau automatique ajouté.
Les Actions reprennent les deux SHA du workflow V2 historique, sans nouvelle
Action ni privilège. Linux et installation future restent non exécutés ; le
push et tout lancement distant restent réservés au pilote. Les conditions
[Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
et leur coût effectif n'ont pas été vérifiés par un lancement.
