# PhiMotion O18.9 dans le site PN

Cette décision décrit l’intégration historique 851d305. La provenance active
et les adaptations actuelles sont documentées dans
[PhiMotion 0.1.0-rc.1 dans PN](phimotion-rc1-migration.md).

La scène embarquée provient de [PhiMotion O18.9](https://github.com/Marklhor/PhiMotion/tree/851d30538855ffbd615b3ef6677497657978807c). Elle vit dans `vendor/phimotion-course`. La Home, le Sommaire, Fibonacci, le pied de page et l’encadré utilisent cette révision. La distribution historique de vendor/phimotion reste disponible pour la comparaison et la vérification d’intégrité. Le navigateur ne contacte pas GitHub pour charger le moteur.

Seul le fichier de scène du moteur est adapté au site. Il utilise le titre h2, les paragraphes, la surface et le vrai lien HTML. Les commandes Vue remplacent les réglages de laboratoire. Le module de compilation publie les sources MPL et leurs empreintes sous `/phimotion/course/manifest.json`. Les empreintes portent sur le texte UTF-8 normalisé en LF. À chaque montée de version, comparer les fichiers à la révision Git, reporter les adaptations et revoir les empreintes.

| Besoin | Décision | Risque et contrôle |
| --- | --- | --- |
| Lire le contenu et suivre le lien | Le cadre HTML existe avant le chargement. Canvas est décoratif. Le lien reste au premier plan. | En cas de chargement impossible ou de préférence de mouvement réduit, conserver le contenu et le lien. |
| Décomposer et jouer | Charger à 240 px de la fenêtre. Démarrer à 35 % de visibilité avec le profil électrique actif et une vitesse de 45 %. | Ne pas capturer le défilement tactile. Les commandes restent hors de la surface. |
| Suspendre et changer de thème | La largeur ne dépend pas du texte des boutons. Le changement de thème repeint la texture. | Comparer les pixels en pause, puis vérifier le changement de couleur et la reconstruction. |
| Conserver le trajet du pied de page | Le SVG garde les 64 pièces, la fenêtre de vol de 1650 ms et la phase d’assemblage de 1050 ms. La boucle et les fonctions mathématiques viennent de PhiMotion. | Contrôler les positions dans les deux sens et l’activation clavier. |

## Recette locale

Avec le serveur de développement actif, exécuter `node check-course.mjs`. La variable PN_URL accepte une adresse locale sous 127.0.0.1 pour la prévisualisation compilée. Vérifier également `npm test`, `npm run build -- --outDir dist-phimotion` puis `npm run test:motion`. La qualification de la Home lit ce dernier répertoire. Les tests Chrome à 320 et 390 px simulent les dimensions mobiles. La prise des cubes à la souris reste indépendante des gestes tactiles natifs.

## Les cinq cubes de Fibonacci

Les deux modes utilisent les douze modules source O18.9 de `vendor/phimotion-course/src`. Leur contenu est identique à la révision 851d305, après normalisation des fins de ligne. L’encadré, le pied de page et Fibonacci partagent ainsi les mêmes modules quand ils en ont besoin. La scène expérimentale de l’encadré conserve son chargement séparé.

| Besoin | Décision | Risque et contrôle |
| --- | --- | --- |
| Préserver le rythme | Garder les cinq SVG de 44 px dans l’ordre 1, 1, 2, 3, 5 et la fonction fibonacciPhases de PN. Le rendu appelle les modules domain et render de PhiMotion. | Comparer les images sur les six cycles de 4 400 ms, pendant le décalage et le retour à l’unisson. |
| Jouer sans lancer la lecture | Charger createPhiMotion à la demande. Détruire le rendu précédent lors du changement de mode. | Vérifier un seul canevas, la réaction au balayage en pause et la préférence après rechargement. |
| Garder une alternative statique | Conserver les cinq images natives et respecter la préférence de mouvement réduit. | Contrôler le démontage, l’échec du rendu et le décodage tardif des textures. |

Exécuter `node check-fibonacci.mjs` en utilisant la même variable PN_URL que pour l’encadré. Sur le serveur de développement non minifié uniquement, la variable PN_SAMPLE=1 pilote les images de test à intervalles fixes et affiche onze empreintes par largeur. Comparer les résultats dans le même navigateur et sur la même machine avant et après chaque mise à jour. La vérification locale O18.9 a retrouvé les 33 empreintes de départ à 320, 390 et 1440 px.

## Home et Sommaire

La Home importe la même entrée que le jeu libre de Fibonacci. Le Sommaire charge la fonction explosion depuis le module de domaine au premier aperçu. La synchronisation, les SVG et les règles de présentation restent dans PN. Les mentions légales renvoient à la liste courante des sources sous /phimotion/course/. La version du paquet demeure 0.1.0-alpha.9, le commit distingue les révisions.

| Besoin | Risque | Contrôle |
| --- | --- | --- |
| Conserver une rangée et les proportions de chaque icône | Une case peut rester carrée et la texture se comprimer | Comparer cases et rendu sur une grille de 96 px dans les deux thèmes. Largeur minimale admise de 60 px pour les illustrations PN. |
| Conserver la surface de jeu | Le redimensionnement ou le montage d’une route peut perdre la pause | Mesurer les deux commandes, la scène et le canevas à 390 et 1440 px. Balayer en jeu libre et vérifier la pause après retour. |
| Conserver les sept cubes du Sommaire | Un changement de trajectoire ou un chargement tardif peut interrompre le retour | Vérifier le survol, le clavier, le mouvement réduit et le toucher émulé. Comparer les sept trajectoires sur les 990 ms du scénario. |

Lancer `node check-home-fractal.mjs` après compilation avec le serveur de prévisualisation actif. PN_URL pointe sur la racine locale sous 127.0.0.1 (port 4492 par défaut), PN_DIST désigne le dossier de compilation. Le contrôle utilise Chrome et Firefox de Playwright. Pour une comparaison entre deux versions, fournir un répertoire GEOMETRY_DIR et la phase PHASE=before puis PHASE=after. Utiliser les mêmes versions de navigateurs sur la même machine.
