# SymSvel FRONT

<!-- symsvel-brand:start -->
<p align="center">
  <a href="https://symsvel.com/"><img src="https://raw.githubusercontent.com/Symsvel-Framework/symsvel-tooling/07264829c404bcaecf1d8ce25c6a71e5beab2ae9/resources/documentation/theme/mark.png" alt="SymSvel Framework" width="48"></a>
  &nbsp;&nbsp;
  <a href="https://doc.symsvel.com/"><img src="https://raw.githubusercontent.com/Symsvel-Framework/symsvel-tooling/07264829c404bcaecf1d8ce25c6a71e5beab2ae9/resources/documentation/theme/zeko.webp" alt="Zeko, le gecko SymSvel" width="88"></a>
</p>
<p align="center"><a href="https://symsvel.com/">Site officiel</a> · <a href="https://doc.symsvel.com/">Documentation développeur</a></p>
<!-- symsvel-brand:end -->

> [!IMPORTANT]
> **Vous souhaitez utiliser SymSvel ? Rendez-vous sur [SymSvel CLI](https://github.com/Symsvel-Framework/symsvel-cli).** Ce dépôt est un **composant du framework**, pas un point d'installation autonome. Création de projets, installation des modules et mises à jour passent par la CLI. Les éventuelles commandes Composer, npm ou Symfony décrites ci-dessous concernent le travail des mainteneurs, sauf indication explicite contraire.

> [!WARNING]
> **SymSvel est en cours de développement.** Les fonctionnalités et procédures peuvent évoluer ou présenter des anomalies. **Utilisation à vos risques et périls.**

Interface **publique** SvelteKit du framework SymSvel. Ce dépôt fournit les sources natives de l'interface ; une fois installées dans un projet, les modifications locales appartiennent au projet.

## Installation dans un projet SymSvel

Depuis un environnement disposant de la CLI SymSvel :

```bash
symsvel create-project --components=front
```

Pour un projet de développement ou un crash-test, ajouter `--dev`. Le BO est toujours inclus lors de la création ; `--components=all` installe BO, App et Front. La CLI et le Tooling pilotent l'installation, la provenance et les mises à jour. Ne pas recréer manuellement ce dépôt avec `npx sv create` pour installer un composant SymSvel.

## Développement du dépôt

```bash
npm ci
npm run dev
npm run check
npm run lint
npm run build
npm run qa
```

Les scripts sont définis dans `package.json`. `npm run qa` exécute les contrôles statiques, le build, les tests unitaires et Playwright ; l'exécution locale de Playwright peut nécessiter ses navigateurs. Le build utilise l'adaptateur statique SvelteKit déclaré dans les dépendances.

## Mises à jour dans les projets

```bash
symsvel update front
```

La mise à jour native est orchestrée par Tooling, avec suivi des fichiers gérés et contrôle des conflits. Elle ne doit ni écraser les modifications locales conflictuelles ni manipuler les branches Git du projet. Voir [le contrat technique](https://github.com/Symsvel-Framework/symsvel-tooling/blob/feat/60-update-init-simplification/docs/component-updates-v1.md).

Les parcours complets de création, Setup Wizard, synchronisation des modules et mises à jour doivent encore être éprouvés sur XT avant validation finale des PR CLI #10 et Tooling #62.

## Intégration continue GitHub-hosted (22/11/2026)

La CI de ce dépôt public utilise désormais **Ubuntu 24.04 sur les runners GitHub**, sans dépendance au Docker du mainteneur. Le workflow actif est `.github/workflows/ci.yml` ; il installe Node.js 24, lance `npm ci`, installe Chromium avec `npx playwright install --with-deps chromium` et conserve les contrôles Svelte/TypeScript, lint, build, tests unitaires et Playwright. L'ancienne version `ci.yml.stub` est inactive.

La publication par tag (`.github/workflows/release.yml`) utilise elle aussi GitHub-hosted. Les runners auto-hébergés sont réservés à `symsvel-packages` et `symsvel-recipes`, qui restent privés. Une CI verte ne remplace pas les crash-tests locaux.

## Dictionnaires statiques de traductions (17/11/2026)

Tooling peut publier `src/lib/i18n/generated/<lang>.ts` depuis le BO de développement. Le helper `generatedTranslation(language, key)` dans `src/lib/i18n/generated-translations.ts` découvre les fichiers présents à la compilation SvelteKit et résout les clés imbriquées, avec repli français par clé. Le Front de base n'a pas encore de pages métier consommatrices : les modules Front doivent utiliser cette fonction pour leurs textes. Aucune dépendance à Node ou Redis en production et aucun rebuild déclenché depuis le BO ; les sources mises à jour sont construites au prochain déploiement CD.

## Traductions des composants et modules (18/11/2026)

Les textes système sont fournis par le composant sous `src/lib/translations/system/<lang>.ts` ; les textes des modules par Tooling sous `src/lib/translations/<module>/<lang>.ts`. La convention est `<scope>.<module|system>.<key>`. Le helper préfère `src/lib/translations/generated` et conserve une lecture des anciens `src/lib/i18n/generated` durant la migration. Chargement statique au build, fallback français à la clé, aucune requête runtime.

### Dictionnaires et formatage

`src/lib/translations/**` est exclu de Prettier, car ces fichiers sont des exports TypeScript de données JSON strictes analysées par Tooling. Les dictionnaires synchronisés depuis les modules et les fichiers générés par Languages ne doivent pas être réécrits en objets JavaScript à clés non citées. Les autres sources du projet restent formatées normalement.

### Traductions du squelette Front

Le squelette public Front fournit ses deux textes natifs dans `src/lib/translations/system/{fr,en}.ts` sous `front.system.welcome.*`. L'écran reste statiquement prérendu en français et utilise la langue du navigateur après hydratation, sans API de langue, stockage local ni serveur Node. Les pages métier futures pourront remplacer ce simple accueil sans conserver ses clés inutilisées.

### CI des dictionnaires Front (18/11/2026)

La dernière CI Front de `feat/translations-sources`, comprenant le dictionnaire natif `front.system.welcome.*` et le build statique, a terminé avec succès sur les runners locaux. Le déclencheur temporaire de cette branche a été retiré pour conserver la politique habituelle `dev`/`main`. Les CT locaux resteront nécessaires avant merge.

## Licence MIT et contributions

Ce dépôt est distribué sous [licence MIT](LICENSE). Le code peut être utilisé, modifié et redistribué, y compris dans des projets commerciaux ou propriétaires, dans les conditions de cette licence (notamment la conservation de la notice de copyright et de licence).

**Contribuer :** créer un fork, puis proposer une pull request vers `dev` lorsque cette branche existe, sinon vers la branche par défaut. Expliquer la modification et fournir les tests et la documentation concernés. Les mainteneurs conservent la maîtrise des revues, des validations (CI et crash-tests), de l'intégration et des releases officielles. Une PR ne garantit pas son acceptation.

**Versions officielles :** seules les versions diffusées par l'organisation [Symsvel-Framework](https://github.com/Symsvel-Framework) sont officielles. Les forks sont libres sous MIT, mais ne doivent pas être présentés comme officiellement approuvés par les mainteneurs. Cette distinction n'ajoute aucune restriction aux droits accordés par la licence MIT sur le code.

## Déploiement statique

Le Setup de production renseigne les variables GitHub Actions `PUBLIC_API_URL` (origine HTTPS Back) et `DEPLOY_PATH` (répertoire de publication dédié) avant de déclencher le CD. Pour un déploiement manuel, configurer ces variables dans le dépôt. Configurer les secrets GitHub `SSH_HOST`, `SSH_USER`, `SSH_PORT`, `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS`, puis renommer le fichier en `deploy.yml`. Le modèle `.stub` est livré dès l’installation du composant et reste inactif tant qu’il n’est pas renommé. Le répertoire distant doit être dédié aux fichiers statiques (rsync supprime les fichiers obsolètes). Le workflow est déclenché par le Setup ou manuellement, jamais automatiquement au push.

## Origine API commune (28/11/2026)

Le helper `src/lib/api/client.ts` exporte `apiBaseUrl`, utilisé par le branding et les modules publics comme GDPR. `PUBLIC_API_URL` est prioritaire ; sans configuration explicite, les noms locaux conventionnels `front.*` et `www.*` pointent vers `backend.*`, en conservant protocole et port. Les domaines personnalisés nécessitent la configuration explicite. Le helper ne modifie ni les CORS ni la validation stricte des origines côté Back. Tests unitaires du fallback et de la configuration prioritaire.

## Layout GDPR intégré (28/11/2026)

L'hôte découvre facultativement `LayoutRuntime.svelte`, lui confie le contenu et maintient un seul gestionnaire de consentement. En l'absence de ce point d'entrée, l'ancien `Runtime.svelte` reste compatible ; sans GDPR, le layout natif est inchangé. Les préférences et la confidentialité sont accessibles en pied de page non fixe.

## Maintenance native / Native maintenance (ADR 0013)

FR : le Front sonde `/api/health` au démarrage sans credentials ni cache (timeout 4 s), au retour de focus et toutes les 5 s pendant la maintenance, même sans API métier. En mode technique ou fonctionnel, `/maintenance` remplace le contenu et les runtimes GDPR/Tracking. La page est autonome et personnalisable dans `src/lib/maintenance/branding.ts`, `MaintenanceScreen.svelte`, favicon et dictionnaires locaux `system.maintenance` FR/EN (fallback EN). Seule une sonde fraîche confirmant `maintenance: false` permet le retour à l'accueil. Les nouveaux appels JSON publics peuvent utiliser `publicApi` du client natif, qui observe les métadonnées de maintenance sans credentials ; le branding l'utilise déjà. Les modules utilisant directement fetch doivent intégrer l'observation du même état (qualification à venir). Une panne réseau ou un 503 non qualifié ne confirme ni ne lève la maintenance. L'ancien Back sans métadonnées reste compatible au démarrage mais ne confirme pas la sortie de maintenance. CT conjoint requis.

EN: Front probes `/api/health` on startup without credentials or caching (4 s timeout), on focus and every 5 s during maintenance, even without business APIs. Technical or functional mode replaces content and GDPR/Tracking runtimes with `/maintenance`. The standalone page is customizable via `src/lib/maintenance/branding.ts`, `MaintenanceScreen.svelte`, favicon and local FR/EN `system.maintenance` dictionaries (EN fallback). Only a fresh probe confirming `maintenance: false` returns to the home page. New public JSON calls can use the native client's `publicApi`, which observes maintenance metadata without credentials; branding already uses it. Modules using direct fetch must integrate the same state observation (qualification pending). Network failures or unqualified 503s neither confirm nor clear maintenance. Old Back without metadata remains compatible on startup but cannot confirm recovery. Joint CT required.

FR : un booléen de maintenance explicitement vrai sans mode reconnu donne l'état `active`, distinct d'une disponibilité inconnue. Les trois interfaces affichent alors la page autonome ; seule une maintenance explicitement fonctionnelle permet l'exception de gestion BO. Une réponse API ordinaire ne réduit pas un blocage confirmé ; une sonde fraîche est nécessaire. Tests unitaires de régression ajoutés ; CT conjoint encore requis.

EN: an explicit true maintenance flag without a recognized mode yields `active`, distinct from unknown availability. All three interfaces show the standalone page; only explicit functional maintenance allows the BO management exception. An ordinary API response cannot reduce a confirmed restriction; a fresh probe is required. Regression unit tests added; joint CT remains required.

## Participer et soutenir le projet

SymSvel est un projet en cours de développement. Pour contribuer, proposer une amélioration ou échanger avec le mainteneur : **[xavier@xavier-tezza.fr](mailto:xavier@xavier-tezza.fr)**.

SymSvel vous est utile et vous souhaitez me remercier ? **Offrez-moi une bière ! 🍺** (lien PayPal à compléter avant l'ouverture publique).

## Navigation native Front / Native Front navigation

FR : Front utilise déjà les deux emplacements natifs shell.main et shell.footer, en lecture anonyme avec la langue éditoriale exacte. Aucun changement de layout nécessaire. La CI navigateur assemble la révision Menus correspondante, vérifie les deux emplacements exclusifs, le transport sans authentification et leur absence en maintenance. Les CT conjoints restent requis.

EN: Front already mounts the two native slots shell.main and shell.footer through anonymous exact-editorial-locale reads. No layout rewrite is needed. Browser CI assembles the matching Menus revision, checks the two exclusive slots, anonymous transport and absence during maintenance. Joint crash tests remain required.

## CI et livraison des projets / Project CI and delivery

FR : `.github/workflows/project-ci.yml` est la CI des projets applicatifs, versionnée automatiquement lors du push. Elle ne s'exécute pas dans le dépôt officiel, qui conserve sa CI d'intégration. Le workflow `deploy.yml.stub` reste inactif jusqu'à son renommage en `deploy.yml`. Après qualification de la CI d'un push sur `main`, la CD automatique peut livrer seulement le SHA validé, si `PUBLIC_API_URL` et `DEPLOY_PATH` ont été configurés (par le Setup de production ou manuellement une fois l'hébergement prêt). Le dispatch du Setup ou d'un mainteneur exige aussi une CI verte du SHA courant. Avant la production, ne renseignez pas les deux variables. La mise à jour native préserve les workflows actifs personnalisés : reportez volontairement les changements du stub dans votre workflow.

EN: `.github/workflows/project-ci.yml` is tracked in application projects and skips the official framework repository. Activate the deployment stub as `deploy.yml`. Automatic delivery requires a successful same-repository push Project CI on main and configured production `PUBLIC_API_URL` and `DEPLOY_PATH`. Manual Setup/maintainer dispatch also requires green CI for the exact current revision. Active customized workflows remain project-owned; apply updated stub changes explicitly.
