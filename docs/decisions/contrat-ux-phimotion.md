# Contrat d’intégration entre l’UX/UI et PhiMotion

## Décision actuelle

La Home conserve sa scène interactive. Seule la composition Fibonacci de l’introduction de Mon parcours utilise une seconde instance indépendante. Le parcours et la timeline restent hors du moteur.

Ce document décrit les limites entre les interventions UX/UI et celles qui concernent le moteur. Il complète les règles de `src/contexts/home/AGENTS.md` et l’architecture décrite dans `ARCHITECTURE.md`. L’étude antérieure `about-fibonacci-cdc-amdec.md` décrit une intégration envisagée avant cette décision.

## Cartographie des responsabilités

| Zone | Fichiers principaux | Responsabilité et limite |
|---|---|---|
| Scène Home | `src/contexts/home/ui/components/TechIconList.vue`, `src/contexts/home/domain/iconLayout.js`, `src/contexts/home/domain/home.content.js` | Dimensions, ordre des icônes, interactions, chargement du moteur et commandes. Zone protégée par `src/contexts/home/AGENTS.md`. |
| Composition Home | `src/contexts/home/ui/views/HomePage.vue`, `src/contexts/home/ui/home.css` | Identité, présentation et appel à l’action. La scène garde son parent et sa place dans la grille. Toute modification autour de la scène peut changer ses dimensions. |
| Moteur | `vendor/phimotion/` et dépôt de travail `G:\Dev2026\ClaudeCode\PhiMotion` | Implémentation physique, rendu et cycle de vie. Lecture seule pour l’intervention UX/UI décrite dans `AGENTS.md`. |
| Page Mon parcours | `src/contexts/about/` | Le contexte Mon parcours prend en charge l’interface, l’intégration et les tests de la scène Fibonacci. Seul `FibonacciMark.vue` crée son instance. Préserver les cinq SVG, la lecture volontaire, le jeu libre et le défilement natif. |
| Éléments partagés | `src/core/ui/`, `src/core/styles/` | Composants communs, thèmes et styles. Un changement peut atteindre Home et Mon parcours. Vérifier les sélecteurs et les dimensions calculées sur les deux pages. |
| Compilation et qualification | `vite.config.js`, `motion-source.js`, `check-motion*.mjs`, `motion-isolation-hosts.js` | Chargement, publication des sources couvertes et contrôles spécialisés. Le fichier `motion-source.js` prépare des fichiers de licence et de source au build. Leur présence dans le build ne signifie pas que À propos exécute le moteur. |

## Dépendances et cycle de vie

Sur Home, `HomePage.vue` fournit la préférence de lecture à `TechIconList.vue`. Ce composant charge le module PhiMotion à la demande, crée son instance et la détruit au démontage. Il conserve le choix de lecture à travers les changements de route selon la logique existante.

Sur Mon parcours, `FibonacciMark.vue` affiche les cinq SVG et la légende de `fibonacciIdentity`. Le premier clic sur Lecture ou Jeu libre charge le moteur. En mode `orderedCycle`, les cinq images retrouvent leurs cases dans l’ordre 1, 1, 2, 3, 5 sans permutation. Le jeu libre peut être actif en pause et conserve `pan-y pinch-zoom`. Les boutons restent indépendants de ceux de la Home.

Une navigation vers Mon parcours après avoir visité Home peut laisser le module JavaScript déjà téléchargé dans le cache du navigateur. La scène Home doit être démontée et son instance libérée. Au premier accès direct, le moteur reste déchargé jusqu’à une activation volontaire. Au retour, le choix est restauré dans la session de l’onglet si le stockage est disponible.

## Règles pour les interventions UX/UI

1. Lire `src/contexts/home/AGENTS.md` et `ARCHITECTURE.md` avant de modifier des styles partagés ou Home.
2. Limiter les styles propres à Mon parcours aux classes `.about__*` et aux éléments qu’elles contiennent. Éviter les sélecteurs globaux sur `svg`, `img`, `button` et les classes `.pm-*`.
3. Préserver la structure de la scène Home, les variables `--pm-*`, les délais `byBottom`, les ressources et les commandes. Vérifier aussi les styles des ancêtres, car la largeur, les marges, le rognage, le toucher et l’empilement influencent l’espace de vol.
4. Pour une modification d’un composant commun comme `MarklhorActionButton`, vérifier les deux pages au clavier, au toucher et avec du texte agrandi. Une commande de À propos peut réutiliser ce composant sans piloter PhiMotion.
5. Si une demande implique de modifier la scène protégée ou le moteur, décrire le besoin et ses conséquences avant de toucher à cette zone. Préserver les modifications locales et les fichiers non suivis.

## Coordination avec le travail sur PhiMotion

L’intervention sur le moteur peut faire évoluer son API, son rendu ou son comportement. Avant une mise à jour de la copie `vendor/phimotion/`, identifier la version et les fichiers concernés, les changements d’API et les tests à reprendre sur Home. Le chantier UX/UI ne synchronise pas cette copie de sa propre initiative.

L1–L12 · Décision de réactivation après le diagnostic des interruptions graphiques. Le moteur suspend les images hors écran. Le composant détruit son instance à la sortie et lors du passage en mouvement réduit. Les SVG restent visibles si le module, le décodage ou le Canvas échoue. La seconde perte de contexte en moins de 30 secondes laisse la scène statique. La timeline et les animations supplémentaires des boutons restent différées.

## Vérification après modification

Depuis la racine du site, dans une copie isolée si les sorties de compilation existantes doivent être conservées

```powershell
npm.cmd test
npm.cmd run build -- --outDir dist-phimotion
npm.cmd run test:motion
git diff --check
```

- Comparer les inventaires SHA-256 avant et après selon `src/contexts/home/AGENTS.md`. Une différence peut provenir d’un travail concurrent. Identifier son origine avant toute correction.
- Comparer les dimensions de `.skills-stage`, `.tech-icons` et `.pm-controls` à tailles de fenêtre identiques. Vérifier les thèmes, le zoom et la préférence de mouvement réduit.
- Ouvrir `/#/a-propos` dans une session neuve. Vérifier les cinq SVG, les deux commandes et l’absence de canevas. Tester lecture, pause au clavier, jeu en pause, défilement vertical, sortie de fenêtre et reprise. En mouvement réduit, vérifier le retour aux seuls SVG.
- Passer de Home à À propos puis revenir. Vérifier la libération de la scène Home, la reprise selon la préférence conservée et l’absence d’erreur dans la console.
- Vérifier les interactions de la scène Home selon la recette de `AGENTS.md`. Distinguer les essais tactiles émulés des essais sur appareil physique.

## Fichiers de la scène Fibonacci

Le contexte Mon parcours assure désormais l’UX/UI, l’intégration et les tests de cette scène. La responsabilité du moteur, de sa distribution et de la scène Home reste à l’instance PhiMotion.

- `ui/components/FibonacciMark.vue` porte la scène, ses commandes et leur cycle de vie.
- `domain/fibonacciControls.js` contient les libellés des commandes.
- `__tests__/FibonacciMark.spec.js` vérifie les scénarios de la scène.
- `fibonacciIdentity` dans `domain/about.content.js` conserve « Mon parcours professionnel » et les cinq SVG de `public/assets/img/fibonacci/`.

Conserver l’ordre 1, 1, 2, 3, 5, le rendu orange et bleu et les réglages locaux. La lecture et le jeu libre restent indépendants. La préférence `pn.about.fibonacci.v1` reste distincte de celle de Home. Les styles de la scène restent isolés dans le composant. Le moteur, `vendor/phimotion/` et la scène Home gardent leurs responsables actuels.

### L13–L22 · Fibonacci

Les deux paires de couleurs proviennent des SVG. Elles sont locales à la scène, comme la durée et les amplitudes. Conserver les valeurs de --pm-rise en pixels et modifier simultanément la largeur de la scène pour déclencher sa nouvelle mesure. Vérifier les commandes et le défilement à 320 px. La Home garde la texture source et ses réglages de trajectoire.

### Rythme de lecture de Fibonacci

En lecture automatique, `createFibonacciRhythm.js` utilise le rendu de PhiMotion en lecture seule. Les cinq images partagent un canevas visible. `fibonacciRhythm.js` calcule leurs phases selon l’angle d’or, avec une transition progressive entre synchronisation et décalage. Un cycle dure 4,4 secondes. Le jeu libre utilise l’instance native et libère le rendu automatique avant de démarrer. Les deux rendus ne fonctionnent jamais simultanément.

L’adaptation dépend des structures attendues par `vendor/phimotion/src/render.js`. Lors d’une mise à jour de PhiMotion, vérifier cette interface interne, les tests de rythme et la lecture dans le navigateur. Les styles de la légende et les fondus des bords restent propres à Mon parcours.
