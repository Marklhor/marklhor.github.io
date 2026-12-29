<a href="https://marklhor.github.io/">
  <picture>
    <source media="(max-width: 1023px)" srcset="docs/readme/marklhor-mobile.png">
    <img src="docs/readme/marklhor.png" alt="Marklhor · Patrick Nardi · Ingénierie industrielle et développement d’applications">
  </picture>
</a>

<p align="center">
  <strong><a href="https://marklhor.github.io/">Visiter le portfolio</a></strong> ·
  <a href="https://marklhor.github.io/#/mon-parcours">Mon parcours</a> ·
  <a href="https://marklhor.github.io/#/github">Mes projets</a> ·
  <a href="https://marklhor.github.io/#/cv">Mon CV</a>
</p>

# Et vous, vous signeriez ?

Une machine à **180 000 €** attend votre feu vert. Le fournisseur vous présente dix essais réussis. L’opératrice, elle, veut comprendre pourquoi une pièce a été acceptée. Avant de signer, qu’allez-vous vérifier ?

<a href="https://marklhor.github.io/#/ma-methode/mission-07">
  <picture>
    <source media="(max-width: 1023px)" srcset="docs/readme/mission-07-mobile.png">
    <img src="docs/readme/mission-07.png" alt="Mission 07 · Conforme… vraiment ? Le Gardien des écarts vous attend. Neuf documents, huit étapes, une décision.">
  </picture>
</a>

**[Jouer à « Conforme… vraiment ? »](https://marklhor.github.io/#/ma-methode/mission-07)** · 45 à 60 min · Simulation fictive

Dans cette mission, vous prenez ma place au moment de la réception d’un équipement. Interrogez l’équipe, confrontez les mesures au cahier des charges et défendez votre décision devant le comité. Le Gardien des écarts a quatre boucliers. À vous de trouver ce qui les fait tomber.

## De l’atelier au code

Chez ARCESI, je pilote l’acquisition de moyens industriels et je développe des outils pour mon équipe. Dans les deux cas, je commence par demander à la personne qui va s’en servir de me montrer un cas concret.

Une valeur affichée à l’écran, par exemple, a parfois traversé un capteur, un programme et une base de données. Quand le résultat paraît étrange, je suis la même mesure d’un bout à l’autre. C’est souvent en refaisant l’essai avec l’utilisateur qu’on comprend où chercher.

- **[Essayer les six ateliers](https://marklhor.github.io/#/ma-methode)** · Préparer, réaliser, vérifier, ajuster. Dans chaque atelier, vous pouvez tester une hypothèse, voir ses effets et reprendre votre décision.
- **[Manipuler le cube des compétences](https://marklhor.github.io/#/ma-methode?demo=cube)** · Explorez les six faces, feuilletez votre carnet et ouvrez la mission secrète. La démo laisse votre progression intacte.
- **[Suivre mon parcours](https://marklhor.github.io/#/mon-parcours)** · Des essais de sellerie du Kangoo à une application Vue.js et Java chez Ntico, en passant par l’automatisation des dossiers de production.

## PhiMotion · À vous de jouer

### [Sur l’accueil, dessinez avec les cubes](https://marklhor.github.io/)

J’ai développé PhiMotion pour donner vie aux cubes du portfolio. Le dépôt est privé, mais vous pouvez jouer avec les cubes directement sur le site.

Sous les icônes, activez le bouton en forme de cube pour passer en **jeu libre**. Tracez un cercle, puis changez brusquement de direction. Maintenant, essayez de dessiner la première lettre de votre prénom.

### [Dans Mon parcours, bousculez les cubes](https://marklhor.github.io/#/mon-parcours)

Lancez l’animation, puis mettez-la en pause. Activez le **jeu libre** et passez le doigt ou la souris sur les cubes. Même à l’arrêt, ils réagissent à vos gestes.

## Installer le portfolio

Pour garder le portfolio sous la main, ouvrez son menu et choisissez **Installer l’application** ou **Aide à l’installation**. Une connexion Internet reste nécessaire.

## Explorer le code

Ce portfolio est une application **Vue 3** construite avec **Vite** et **Vue Router**. Les pages sont organisées par domaine métier. La [carte des contextes](context-map.md) détaille les liens entre les modules.

| Pour comprendre… | Point de départ |
| --- | --- |
| La navigation entre les pages | [Routeur](src/app/router.js) |
| Les boutons, le menu, les thèmes et le pied de page | [Composants et styles partagés](src/core/) |
| La frise et les recommandations | [Mon parcours](src/contexts/about/) |
| Les ateliers, les règles de simulation et le carnet | [Ma méthode de travail](src/contexts/method/) |
| Le Gardien et les huit étapes de la mission | [Mission 07](src/contexts/method/mission07/) |

### Lancer le portfolio en local

Utilisez Node.js 24 et npm, comme dans [le workflow GitHub Actions](.github/workflows/pages.yml). Depuis la racine du dépôt, lancez les commandes suivantes.

```bash
npm ci
npm run dev
```

Ouvrez l’adresse indiquée par Vite. Pour accéder directement à la mission, ajoutez `#/ma-methode/mission-07` à la fin de l’adresse.

### Tester et compiler

```bash
npm test
npm run build
npm run preview
```

Vitest vérifie les règles métier et les composants Vue. La compilation produit le dossier `dist/`. Pour rejouer les ateliers et vérifier les carnets PDF avec Microsoft Edge installé, lancez `node scripts/check-method.mjs msedge`.

---

<p align="center">
  <img src="public/assets/img/favicon.svg" width="48" alt=""><br>
  Merci d’avoir pris le temps de faire un tour dans mon atelier.<br>
  <strong>À la prochaine ;)</strong> · <a href="https://marklhor.github.io/#/a-propos">Marklhor</a>
</p>
