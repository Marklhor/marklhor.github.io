# PhiMotion dans PN01

La seule copie embarquée est dans `vendor/phimotion-course/`. Elle vient du
[commit 2e2f083 de Marklhor/PhiMotion](https://github.com/Marklhor/PhiMotion/commit/2e2f083fdbfb0023b9432922129d843889c8b72a).
Le suffixe local `+git.2e2f083` distingue cette révision du tag historique RC.1.
Les anciennes distributions restent consultables dans l’historique Git de PN01 au commit `40eea95`.

Les icônes de l’accueil, le parcours et la carte de cours partagent cette source.
Le module Surface Motion reste disponible sur demande, sans activation globale du défilement.
La scène de cours adapte le HTML et les commandes de PN01, conserve le rendu logiciel des deux
Canvas sous Edge Windows et utilise le contrôleur de performance du moteur.
Le fichier `src/contexts/about/domain/PhiMotion-impacts.json` configure les impacts, la charge,
les matériaux et la vitesse initiale de 56 %. Le curseur permet des pas de 1 %.

## Mise à jour

1. Vérifier le commit amont, extraire ses sources sans les modifier et comparer les fichiers à son arbre Git.
2. Actualiser le manifeste, les empreintes SHA-256 et la référence dans `course-source.js`.
3. Reporter les changements de scène dans `phimotionCourseScene.js` en conservant les adaptations PN01.
4. Vérifier le profil et les tests avec `npm test`, `npm run build -- --outDir dist-phimotion` et `npm run test:motion`.
5. Contrôler les sources MPL publiées dans `/phimotion/course/`. L’ancienne entrée `/phimotion/` y redirige.
