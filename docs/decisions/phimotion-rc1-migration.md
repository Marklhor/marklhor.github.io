# PhiMotion 0.1.0-rc.1 dans PN

La copie active `vendor/phimotion-course/` provient de la
[préversion publiée v0.1.0-rc.1](https://github.com/Marklhor/PhiMotion/releases/tag/v0.1.0-rc.1),
au commit [`a731a59d94fe24aff232b419281f2ec9673efce9`](https://github.com/Marklhor/PhiMotion/commit/a731a59d94fe24aff232b419281f2ec9673efce9).
Le tag a été vérifié par Git et la [CI de livraison](https://github.com/Marklhor/PhiMotion/actions/runs/50662292524)
a réussi. L’arbre Git est identique à celui de la candidate `af7b78b`, qui
contenait W26, descendant de W21 et W17.

Les cinq artefacts téléchargés depuis la préversion et leurs empreintes sont conservés
dans `docs/vendor-releases/phimotion/0.1.0-rc.1/`. Le SHA-256 du ZIP complet est
`a1ebef86380a217fcc6c613e20f631eeb2a87a9ff9bce32b257472f7598ed57a`.
Le manifeste publié a pour SHA-256
`c099715e78a95da5a982593bb687684f8cd143e3429eae984a840995b14cfc8d`.
Les empreintes des fichiers téléchargés ont été comparées aux digests GitHub.
Le test d’intégrité compare le manifeste archivé aux sources actives. Les archives
de documentation restent hors de la distribution web compilée.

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

W17 est activé par défaut dans les instances `createPhiMotion` de la Home,
du jeu libre Fibonacci et du CV. La lecture synchronisée de Fibonacci et
l’encadré des cours conservent leurs rendus Canvas personnalisés. Le Sommaire
et le pied de page utilisent leurs animations SVG locales.

Le contrôle `npm run test:motion:adaptive` exerce W17 sur la Home dans Chrome.
Il simule des images lentes dans le navigateur de test et vérifie la baisse du
tampon Canvas, sa stabilité en pause et son retour à la résolution initiale.
L’instrumentation est limitée au test et ne modifie aucun fichier du moteur.
Ce contrôle nécessite Chrome et un port local 4491 disponible.

Les contrôles de recette sont `npm test`, `npm run build -- --outDir
dist-phimotion`, `npm run test:motion`, puis `check-home-fractal.mjs`,
`check-fibonacci.mjs`, `check-course.mjs`, `check-scene-compatibility.mjs` et `check-home-footer-transition.mjs`
avec les serveurs locaux attendus. Les contrôles de géométrie comparent les
mêmes tailles et navigateurs avant et après migration.
