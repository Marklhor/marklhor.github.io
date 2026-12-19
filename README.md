# site_page-presentation-v2 — Vue.js

Version 2 du site de présentation de Patrick Nardi, en **Vue 3 + Vite +
vue-router**, organisée en **DDD** avec **tests unitaires (vitest)**.
Reprend le graphisme et les comportements de la V1 vanilla
(`../site_page-presentation`), inspiré du site B
(timmyweatherhead.github.io/site-cours).

Voir **[context-map.md](./context-map.md)** pour la carte des contextes.

## Lancer

```bash
npm install        # déjà fait (node_modules présent)
npm run dev        # http://localhost:5173/  → accueil (header invisible, burger seul)
                   # http://localhost:5173/#/a-propos → à propos (header complet)
npm test           # 38 tests vitest (jsdom + @vue/test-utils)
npm run build      # production dans dist/
```

## Architecture (DDD + Vue)

- `src/shared/` = **shared kernel** : composants transverses
  (`SiteHeader`, `ProgressBar`, `ThemeToggle`, `SiteFooter`, `SiteIdentity`),
  composables (`useTheme`, `useHeaderTucking`, `useReadingProgress`,
  `useReveal`) et styles (`00-tokens.css` … `04-components.css`, dual thème).
- `src/contexts/home/` et `src/contexts/about/` = **bounded contexts** :
  `views/` (page), `components/` (UI du contexte), `data/` (contenu domaine),
  `*.css` (styles du contexte), `__tests__/` (tests du contexte).
- `src/router/index.js` : une route par contexte, avec `meta` (`bare`,
  `identity`, `title`) ; `App.vue` en dérive la variante de layout
  (`.shell--home` / `.shell--about`).

## Gestion des éléments de page, version Vue

| Avant (V1 vanilla) | Maintenant (V2) |
|---|---|
| `kernel.js` manipule le DOM (classes, styles) | composables réactifs (`ref`/`watch`/`computed`) |
| menu hamburger = checkbox CSS + JS de synchro | `v-model="open"` sur le checkbox + `watch` pour `html.menu-open` |
| cascade des icônes = JS pose `--i` | `v-for` + `:style="{ '--i': i }"` dans `TechIconList` |
| contenu HTML en dur | données dans `data/*.content.js`, rendues par `v-for` |
| variantes home/about = classes `body.page-*` posées à la main | `route.meta` → `computed` → classe du shell |
| reveal = JS observe le DOM après coup | `useReveal()` dans la page concernée |

## Tests (`npm test` — 38 tests, 7 fichiers)

- `shared/__tests__/useTheme.spec.js` — bascule dark/light, `data-theme`, persistance localStorage.
- `shared/__tests__/useHeaderTucking.spec.js` — règles du site B : seuil = hauteur header, TREMBLE 6px, repli au scroll bas / retour au scroll haut, désactivé sur la home.
- `shared/__tests__/SiteHeader.spec.js` — menu (4 entrées + slide), `aria-current`, burger ouvre/ferme (html.menu-open, aria-expanded), lien ferme le menu, Échap ferme, identité affichée seulement avec `showIdentity`.
- `shared/__tests__/SiteIdentity.spec.js` — rendu h1/h2/router-link, slot subtitle, tags junior/RQTH.
- `contexts/home/__tests__/HomePage.spec.js` — h1, bulle stage + lien, icônes (`--i`), pitch, CTA vers /a-propos.
- `contexts/about/__tests__/AboutPage.spec.js` — chapitres, citations, timeline (types school/entreprise/rqth), `.reveal`, lazy loading, recommandations, contact LinkedIn.
- `contexts/about/__tests__/about.content.spec.js` — cohérence domaine : toutes les images existent dans `public/`, liens en https, timeline valide.
