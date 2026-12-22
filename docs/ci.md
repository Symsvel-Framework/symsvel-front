# Intégration continue

Depuis le 22/11/2026, la CI des dépôts publics SymSvel s'exécute sur **GitHub-hosted Ubuntu 24.04**, sans runner local. `.github/workflows/ci.yml` utilise Node.js 24, npm et Chromium/Playwright avec ses dépendances système ; déclencheurs : push sur `dev` et `main`, PR vers `dev` et `main` et déclenchement manuel. `ci.yml.stub` est une archive inactive.

Les runners auto-hébergés du mainteneur restent réservés aux dépôts privés `symsvel-packages` et `symsvel-recipes`. Les validations CI ne remplacent pas les crash-tests locaux.

## Releases sur GitHub-hosted (22/11/2026)

La publication de tags `vX.Y.Z` par `.github/workflows/release.yml` s'exécute sur GitHub-hosted Ubuntu 24.04. Elle conserve Node.js 24 et Playwright avec `--with-deps`, la vérification du tag, les contrôles existants et la création de GitHub Release via `actions/github-script@v7`. Aucun tag n'a été créé durant cette migration ; la validation d'une release réelle reste nécessaire.

## Formatage automatique sur dev (17/11/2026)

Comme sur `symsvel-bo`, la CI Front lance maintenant Prettier avant les validations TypeScript, ESLint, build et tests. Sur un push de `dev`, les différences de formatage sont commitées et repoussées sur cette même branche par `github-actions[bot]`, avec rebase sur le dernier commit pour éviter d'écraser des changements simultanés. La CI continue de refuser toute dérive de formatage sur `main` et sur les PR ; aucun formatage automatique n'est déployé en production. Cette homogénéisation a été nécessaire lors de l'ajout des dictionnaires TypeScript générés.

## Première release fonctionnelle (20/11/2026)

Le libellé historique « Aucun changement fonctionnel » est remplacé par des notes générées à partir des changements réels. La QA doit précéder la GitHub Release, déclenchée exclusivement par un tag Git vérifié. Le CT final sans `--dev` est distinct des quatre CT de développement.

## Branding public du projet

Le layout racine fournit un store par instance via `provideProjectBrand()`. Une requête anonyme à `/apiopen/project` après hydratation fournit le nom public pour le titre. Les composants peuvent appeler `getProjectBrand()` pendant leur initialisation et afficher `$brandName`. `SymSvel` est uniquement la valeur de repli. `PUBLIC_API_URL` est exposée via Vite à la compilation ; sans configuration explicite, l'origine est déduite du domaine local. Aucun secret ni jeton n'est envoyé. La CI couvre le nom personnalisé et le repli par Playwright ; le CT vérifie le nom du projet déployé.

## Point de montage confidentialité facultatif (28/11/2026)

Le layout front monte au plus une fois l'entrée native `src/lib/modules/gdpr/Runtime.svelte` lorsqu'elle est synchronisée par Tooling. Le glob Vite exact fonctionne aussi sans GDPR installé ; aucune importation statique obligatoire, aucun SDK, appel de consentement ou logique métier dans le layout. Le scope front est fixé par l'hôte et la langue provient du navigateur, avec fallback EN. Le layout reste propriété de l'hôte : le module ne l'écrase pas. La CI hôte vérifie le build autonome ; la CI GDPR doit vérifier le build assemblé et le point de montage réel avant intégration. BO inchangé.

## CI and dependency maintenance (2026-11-29)

Pushes to `dev` and `main`, pull requests targeting either branch (opened, synchronize, reopened), and manual dispatch run the existing QA. Feature-branch pushes no longer duplicate PR checks; superseded executions of the same ref are cancelled. A dev-to-main promotion may intentionally validate both the dev commit and the PR merge ref. Release and deployment workflows are unchanged.

The installed npm lockfile is audited with `npm audit --audit-level=low` before the existing build, type checks, lint and browser tests. No vulnerability is ignored. Weekly Dependabot maintenance groups npm and GitHub Actions updates targeting dev. Major upgrades remain explicit compatibility reviews. No automatic merge. The config becomes active on the default branch; confirm acceptance and the first run after promotion. Security updates use the default branch and are not constrained by the version-update PR limit. Coordinate bot PRs with the one-open-PR-per-repository rule. CI does not replace local CT.

### Qualified npm security update

The blocking npm audit exposed vulnerable SvelteKit, static adapter and lint-tool dependencies. The lockfile was regenerated with `npm audit fix --package-lock-only --ignore-scripts` (no `--force`), then validated on an isolated qualification branch with `npm ci`, a blocking audit, formatting, Chromium, QA and the static build check. Direct dependency constraints remain unchanged. The transitive minimatch upgrade from 10 to 11 follows the updated ESLint and TypeScript ESLint requirements. Only the qualified lockfile is integrated; the temporary qualification workflow is not included on dev.

## English fallback

The Front translation resolver uses the requested base ISO code (including regional locale normalization), then English. Generated customizations, legacy generated dictionaries and module-owned sources retain their precedence within each language. The static initial render defaults to English; browser hydration selects the actual browser locale. Missing keys remain missing, and no project dictionaries are rewritten. The optional privacy runtime receives English when no browser language exists. Vitest and Playwright cover English fallback and French regional locales.

## Modèle de CD projet / Project deployment template (2026-12-01)

FR : `.github/workflows/deploy.yml.stub` remplace l'ancien fichier `deploy.yml.exemple`, initialement à contenu identique. Le clone natif du composant le livre sans activation. Avant le premier push du projet, configurer `PUBLIC_API_URL` et `DEPLOY_PATH` (voir le garde-fou ci-dessous) et, si souhaité, le nom du workflow et son groupe de concurrence. Configurer les secrets GitHub `SSH_HOST`, `SSH_USER`, `SSH_PORT`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS` sur le dépôt projet. Renommer en `deploy.yml`, puis pousser sur la branche `main` utilisée par Setup. Le workflow accepte exclusivement `workflow_dispatch` : un push ne lance pas de déploiement. La vérification de la clé hôte SSH reste stricte. Attention : rsync avec `--delete` ne doit cibler qu'un répertoire de publication dédié aux fichiers statiques. Ne pas copier les secrets dans le dépôt. La CD réelle est à valider au CT.

EN: `.github/workflows/deploy.yml.stub` replaces `deploy.yml.exemple` originally without changing its content. Native component installation delivers the inactive template. Before the first project push, configure `PUBLIC_API_URL` and `DEPLOY_PATH` (see the guard below), and optionally the workflow name and concurrency group. Configure the five GitHub SSH secrets listed above, rename to `deploy.yml`, and push to the project `main` branch used by Setup. Only manual/API workflow dispatch is enabled, never push-triggered deployment. Strict SSH host verification is retained. The rsync deletion target must contain only dedicated static publication files. Never commit secrets. Actual deployment remains part of CT.

## Correctif de sécurité npm / npm security update (2026-12-01)

FR : les audits CI ont détecté l'avis critique GHSA-ghv9-86vm-4v8m sur cross-spawn 7.0.6. La qualification isolée [46658250082](https://github.com/Symsvel-Framework/symsvel-bo/actions/runs/46658250082) a utilisé `npm update cross-spawn --package-lock-only --ignore-scripts --no-audit --no-fund`, puis `npm ci`, audit bloquant, formatage, Chromium, QA complète et vérification du build et du stub CD inactif. Les trois interfaces sont vertes, zéro vulnérabilité signalée par l'audit. Seule l'entrée transitive cross-spawn passe à 7.1.2 dans le lockfile ; aucune contrainte directe, aucun contournement de l'audit ni changement de workflow actif. La CI dev post-intégration et le CT projet restent requis.

EN: the blocking audit detected critical advisory GHSA-ghv9-86vm-4v8m in cross-spawn 7.0.6. Isolated qualification run 46658250082 resolved only this transitive dependency, then passed npm ci, blocking audit, formatting, Chromium, full QA, static build and inactive CD stub checks on all three interfaces. Only the cross-spawn lock entry changes to 7.1.2. No direct dependency constraint, active workflow or audit policy changes. Post-integration dev CI and project CT remain required.

## Workflow de déploiement du projet / Project deployment workflow

FR : le squelette exclut les workflows internes au framework. Après avoir renommé `.github/workflows/deploy.yml.stub` en `deploy.yml` et configuré la destination, ajouter et commiter le fichier actif normalement, sans `git add -f`. Vérifier sa présence avec `git ls-files .github/workflows/deploy.yml` après ajout ; le Setup ne peut déclencher qu'un workflow publié sur la branche par défaut du dépôt projet. La CI teste les règles d'exclusion Git avec `git check-ignore --no-index`.

EN: the template ignores framework-only workflows. After renaming `.github/workflows/deploy.yml.stub` to `deploy.yml` and configuring the destination, stage and commit the active file normally without `git add -f`. Verify it with `git ls-files .github/workflows/deploy.yml` after staging; Setup can only dispatch a workflow published on the project's default branch. CI checks the ignore rules with `git check-ignore --no-index`.

## Correctif sécurité ws / ws security fix (2026-12-02)

FR : GHSA-37g9-w4hg-h9qr (CVE-2026-140009) : dépendance transitive de développement de Vitest Browser, ws 8.22.0 remplacé par 8.23.0 dans le lockfile, sans modification de package.json. Le contrôle npm audit --audit-level=low et la QA complète restent obligatoires ; npm ci doit vérifier l'intégrité de l'archive. Aucun contournement de l'audit.

EN: GHSA-37g9-w4hg-h9qr (CVE-2026-140009): Vitest Browser transitive development dependency ws 8.22.0 updated to 8.23.0 in the lockfile, without changing package.json. npm audit --audit-level=low and full QA remain mandatory; npm ci must verify archive integrity. No audit bypass.

FR : les tests Front de maintenance couvrent les deux modes sans API métier, le sondage et la reprise, les dictionnaires locaux et les réponses tardives. Les tests navigateur sont simulés ; CT réel, intégration des modules optionnels et qualification des appels fetch directs restent requis.

EN: Front maintenance tests cover both modes without business APIs, polling and recovery, local dictionaries and late responses. Browser tests are mocked; real CT, optional module integration and direct fetch qualification remain required.

FR : un booléen de maintenance explicitement vrai sans mode reconnu donne l'état `active`, distinct d'une disponibilité inconnue. Les trois interfaces affichent alors la page autonome ; seule une maintenance explicitement fonctionnelle permet l'exception de gestion BO. Une réponse API ordinaire ne réduit pas un blocage confirmé ; une sonde fraîche est nécessaire. Tests unitaires de régression ajoutés ; CT conjoint encore requis.

EN: an explicit true maintenance flag without a recognized mode yields `active`, distinct from unknown availability. All three interfaces show the standalone page; only explicit functional maintenance allows the BO management exception. An ordinary API response cannot reduce a confirmed restriction; a fresh probe is required. Regression unit tests added; joint CT remains required.

## Correctif minimatch / minimatch security update

FR : `minimatch` est verrouillé en 11.0.10 (GHSA-3924-r96c-gp9w) via `npm update minimatch --package-lock-only --ignore-scripts --no-audit --no-fund`. La CI conserve `npm ci` et `npm audit --audit-level=low`, suivis des contrôles habituels. Aucun changement de contrainte de dépendance directe.

EN: `minimatch` is locked to 11.0.10 (GHSA-3924-r96c-gp9w) using the targeted npm lock update above. CI retains `npm ci`, `npm audit --audit-level=low` and the existing checks. No direct dependency constraint change.

## Menus natifs / Native menus

FR : le layout charge facultativement MenuOutlet par glob exact pour shell.main et shell.footer, après les contrôles de maintenance. Les commandes GDPR restent indépendantes du menu. Les menus suivent la langue ISO exacte de la page rédactionnelle, sinon la langue UI normalisée ; aucune langue rédactionnelle de remplacement. Sans module ou menu disponible, l'interface native reste utilisable. La CI séparée assemble le véritable module Menus épinglé (et Contents en App/Front) et exécute des tests navigateur, sans distribuer de fixtures ni de dépendance npm supplémentaire.

EN: layout optionally loads MenuOutlet through an exact glob for shell.main and shell.footer after maintenance checks. GDPR controls remain independent of menu configuration. Menus use exact editorial URL language or normalized UI language, never alternate editorial content. Native interface remains available without the module or a usable menu. Separate CI assembles the pinned actual Menus module (and Contents for App/Front) and runs browser tests without shipping fixtures or adding npm dependencies.

## Protection de la CD statique / Static deployment guard (2026-12-13)

FR : dans `deploy.yml.stub`, modifier uniquement les deux variables du job `PUBLIC_API_URL` (origine HTTPS réelle) et `DEPLOY_PATH` (répertoire absolu dédié à cette interface). Le build et son contrôle utilisent la même URL, rsync utilise le même chemin validé. Le précontrôle échoue avant le checkout, le build et SSH si les valeurs sont absentes, d'exemple ou manifestement invalides (dont traversée de répertoires). Les diagnostics suivent la locale du runner, avec repli EN. Aucun changement de secrets, de déclenchement ou de transport. Les tests exécutent le vrai bloc de contrôle du stub et vérifient les diagnostics FR/EN. La destination doit rester exclusivement réservée à la publication statique ; les droits et la destination réelle sont à qualifier au CT.

EN: customize only the job-level `PUBLIC_API_URL` (real HTTPS origin) and `DEPLOY_PATH` (dedicated absolute interface directory) in `deploy.yml.stub`. The build and its check use the same URL; rsync uses the same validated path. Missing, example or clearly invalid values, including path traversal, fail before checkout, build or SSH. Diagnostics follow runner locale with EN fallback. Secrets, dispatch and transport are unchanged. Tests execute the actual template guard and check FR/EN diagnostics. The destination must be reserved exclusively for static publication; actual destination and permissions remain CT requirements.

## Maintenance npm — semver (2026-12-18)

FR : l’audit bloquant de la CI App après intégration de la PR de maintenance #17 a détecté GHSA-rfgr-cjwv-66j6 (ReDoS dans l’analyse des plages de versions de node-semver). App, BO et Front verrouillaient la dépendance transitive de développement `semver` en 7.8.5. Le correctif sur `dev` utilise `npm update semver --package-lock-only --ignore-scripts --no-audit --no-fund` et ne modifie que l’entrée `semver` (7.8.6, URL et intégrité). Les contraintes directes et `package.json` restent inchangés. `npm ci --ignore-scripts --no-audit --no-fund` et `npm audit --audit-level=low` ont réussi localement avec zéro vulnérabilité signalée ; la CI complète existante reste obligatoire, puis CT projet avant promotion stable. Aucun assouplissement de l’audit.

EN: the blocking App CI audit after maintenance PR #17 was merged detected GHSA-rfgr-cjwv-66j6 (ReDoS in node-semver range parsing). App, BO and Front locked the transitive development dependency `semver` at 7.8.5. The dev fix uses `npm update semver --package-lock-only --ignore-scripts --no-audit --no-fund` and changes only the `semver` entry (7.8.6, URL and integrity). Direct constraints and `package.json` remain unchanged. `npm ci --ignore-scripts --no-audit --no-fund` and `npm audit --audit-level=low` succeeded locally with zero reported vulnerabilities; full existing CI and project crash tests are still required before stable promotion. No audit bypass.

FR : la maintenance Dependabot #17 est requalifiée sur le dev corrigé, avec conservation du verrou `semver` 7.8.6. Aucun retour à 7.8.5 n’est accepté ; l’audit et les jobs CI doivent être relancés sur le nouveau candidat.

EN: Dependabot maintenance #17 is requalified against patched dev, retaining the `semver` 7.8.6 lock entry. No regression to 7.8.5 is accepted; rerun the audit and CI jobs on the new candidate.

FR : rétroportage stable limité à l’entrée `semver` du verrou npm ; aucune autre dépendance ni fonctionnalité dev n’est promue. L’audit et la CI du candidat stable, puis le CT projet, restent requis.

EN: stable backport limited to the npm lock’s `semver` entry; no other dependency or dev feature is promoted. The stable candidate’s audit and CI, then project crash testing, are still required.
