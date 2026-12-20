# PhiMotion 0.1.0-rc.1 dans PN

La copie active `vendor/phimotion-course/` provient du commit local candidat
[`af7b78b8d01f1badba4cd59e7e3146b9ebd2af4e`](https://github.com/Marklhor/PhiMotion/commit/af7b78b8d01f1badba4cd59e7e3146b9ebd2af4e).
Le commit contient les sources de W26, descendant de W21 et W17. Le tag et les
empreintes des archives restent à vérifier auprès d’une release de confiance
avant une publication de PN.

Les archives produites depuis ce commit local et leurs empreintes sont conservées
dans `docs/vendor-releases/phimotion/0.1.0-rc.1/`. Le SHA-256 du ZIP complet est
`a1ebef86380a217fcc6c613e20f631eeb2a87a9ff9bce32b257472f7598ed57a`.
Le test d’intégrité compare le manifeste archivé aux sources actives. Les
archives de documentation restent hors de la distribution web compilée.

Le manifeste couvre la licence, les douze modules du moteur et les seize
modules de l’exemple de contact. L’empreinte du manifeste UTF-8 normalisé en
LF est verrouillée dans `course-source.js`. Le contrôle vérifie aussi chaque
source et refuse les entrées supplémentaires. La compilation publie les sources
correspondantes sous `/phimotion/course/`. Le navigateur ne télécharge aucun
moteur depuis GitHub.

Le paquet npm de PhiMotion contient le moteur. La scène de contact nécessite
aussi les modules d’exemple. Ils proviennent du même commit et restent
intacts dans `vendor/`. L’adaptateur
`src/contexts/about/infrastructure/phimotionCourseScene.js` porte les adaptations de PN pour le HTML sémantique,
le thème et les commandes accessibles. Le jeu électrique expérimental reste
hors du site. La prise des cubes est réservée à la souris. Les commandes
restent utilisables au toucher et au clavier, avec défilement natif.

La Home, le Sommaire, Fibonacci, l’encadré des cours, le pied de page et le CV
utilisent cette même provenance active. La distribution historique
`vendor/phimotion/` et ses anciens liens publics restent disponibles pour
compatibilité. Les décisions de qualité et de densité appartiennent au moteur.

Les contrôles de recette sont `npm test`, `npm run build -- --outDir
dist-phimotion`, `npm run test:motion`, puis `check-home-fractal.mjs`,
`check-fibonacci.mjs`, `check-course.mjs`, `check-scene-compatibility.mjs` et `check-home-footer-transition.mjs`
avec les serveurs locaux attendus. Les contrôles de géométrie comparent les
mêmes tailles et navigateurs avant et après migration.
