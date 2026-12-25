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

- `src/core/` regroupe les composants transverses
  (`SiteHeader`, `ProgressBar`, `ThemeToggle`, `FooterDrawer`, `SiteFooter`, `SiteIdentity`),
  composables (`useTheme`, `useHeaderTucking`, `useReadingProgress`,
  `useReveal`) et styles (`00-tokens.css` … `04-components.css`, dual thème).
- Chaque contexte de `src/contexts/` expose ses routes et sépare le contenu
  (`domain/`) de son affichage (`ui/`).
- `src/app/router.js` assemble les routes. `App.vue` utilise leurs métadonnées
  pour configurer les composants partagés sans sélecteur CSS lié à une page.
- `FooterDrawer` gère les interactions et le fond du volet. `SiteFooter` fournit
  son contenu. L’option `footerNearEnd` active les seuils de 220 et 300 px.
  La scène animée fournit ses mesures par `footerLayout`.

## Gestion des éléments de page, version Vue

| Avant (V1 vanilla) | Maintenant (V2) |
|---|---|
| `kernel.js` manipule le DOM (classes, styles) | composables réactifs (`ref`/`watch`/`computed`) |
| menu hamburger = checkbox CSS + JS de synchro | `v-model="open"` sur le checkbox + `watch` pour `html.menu-open` |
| cascade des icônes = JS pose `--i` | `v-for` + `:style="{ '--i': i }"` dans `TechIconList` |
| contenu HTML en dur | données dans `domain/*.content.js`, rendues par `v-for` |
| variantes home/about = classes `body.page-*` posées à la main | `route.meta` → `computed` → classe du shell |
| reveal = JS observe le DOM après coup | `useReveal()` dans la page concernée |

## Tests

Lancer `npm test` pour la suite Vitest. Pour vérifier le volet dans Chrome,
lancer `npm run build -- --outDir dist-phimotion` puis `npm run test:footer`.

- `src/core/ui/__tests__/` couvre les composants partagés, le thème et le comportement de l’en-tête.
- `src/app/__tests__/` vérifie la navigation et la compatibilité des anciennes adresses.
- `src/contexts/*/__tests__/` regroupe les tests propres aux pages et à leur contenu.
- `check-home-footer-transition.mjs` vérifie les interactions, les seuils de défilement, le fond du volet et la navigation entre les six pages.
