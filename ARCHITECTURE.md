# Architecture — site_page-presentation-v2 (Vue 3 + Vite + vue-router + vitest, DDD)

Application statique découpée en **bounded contexts** (DDD) autour d'un
**shared kernel** (`core`). Chaque contexte n'expose que son API publique
(`index.js`) ; tout le reste est interne. **Tout le contenu textuel vit dans
les couches `domain/`** — aucun texte en dur dans les composants Vue.

```
src/
  main.js                 bootstrap (monte l'app + styles du core, classe .js)
  app/                    coquille de l'application
    App.vue               shell : ProgressBar + SiteHeader + <router-view> + FooterDrawer + ThemeToggle
    router.js             compose les routes publiques des contextes + titre d'onglet
  core/                   shared kernel (ne dépend jamais des contexts)
    index.js              barrel du kernel : domaine transverse + UI
    domain/               CONTENU site-wide (100% données, sans dépendance UI)
      site.content.js     site.title, identity (name, header, full), menu,
                            footer, backToTop, themeToggle
      index.js            barrel du domaine
      __tests__/          site.content.spec.js
    styles/               00-tokens → 01-reset → 02-base → 03-layout → 04-components
    ui/
      index.js            barrel : composants transverses + composables
      components/         SiteHeader, SiteMenu, SiteIdentity, ProgressBar,
                          FooterDrawer, SiteFooter, ThemeToggle, BackToTop
      composables/        useReveal, useHeaderTucking, useReadingProgress,
                          useTheme, useMediaQuery, useBackToTop
      __tests__/          tests du kernel (vitest)
  contexts/               un dossier par bounded context (voir context map)
    home/
      index.js            API publique : `routes` (meta.bare = header transparent)
      domain/home.content.js   pitch (données pures)
      ui/
        views/HomePage.vue      hero : identité + icônes techno + pitch + CTA
        components/TechIconList.vue  rangée d'icônes techno
        home.css
        homeFooterLayout.js     mesure la place laissée par la scène animée
      __tests__/          HomePage.spec.js
    about/
      index.js            routes et chargement du parcours
      domain/             chapitres, timeline, recommandations et composition Fibonacci
      ui/                 vue historique, parcours serpentin et animations
      __tests__/          tests du parcours
    site-about/
      index.js            route de présentation du site
      domain/             textes et liens de présentation
      ui/views/           SiteAboutPage.vue
    github/               catalogue et filtres des projets
    method/
      domain/             règles, cas pédagogiques, preuves et simulations sans Vue
      application/        orchestration des ateliers et du pilote
      adapters/           format de sauvegarde V17 et génération du carnet PDF
      ui/                 composants Vue, composition de la session et effets navigateur
    cv/
      index.js            route du CV public
      domain/             contenu du CV et liens de téléchargement
      ui/                 page et animation décorative du CV
    legal/
      index.js            route des mentions légales
      domain/             informations légales à valider avant publication
      ui/views/           LegalPage.vue
```

## Règles

- **Dépendances unidirectionnelles** : `app` → `contexts/*` → `core`.
  Un contexte n'importe jamais un autre contexte ; le transverse passe par
  le kernel (`core/ui` pour les composants/composables, `core/domain` pour
  le contenu site-wide).
- **API publique par barrel** : `import { SiteHeader } from "core/ui"` ;
  à l'intérieur d'un contexte on reste en relatif (`../domain/…`).
- **Domain sans dépendance UI** : `domain/*.content.js` ne contient que des
  données (textes, images, structure), testables isolément. **Règle d'or :
  aucun libellé affiché ne vit dans un composant `.vue`** — il vient du domaine
  (`core/domain/site.content.js` ou `contexts/<ctx>/domain/*.content.js`).
- **Composants « bêtes »** : les composants du kernel reçoivent leur contenu
  du domaine (ex. SiteMenu lit `site.menu.items`) ou par props/slots.
- **Tests au plus près du code** : `__tests__/` à la racine du contexte/kernel,
  miroirs de l'arborescence (`../ui/views/…`, `../domain/…`). Les tests
  comparent au contenu du domaine, pas à des littéraux.
- **Styles** : le kernel impose tokens/thème/base ; chaque contexte ne style
  que ses propres classes (`.home__*`, `.about__*`), mobile first.

### API du bouton partagé

`MarklhorActionButton` est exporté par `core/ui`. Le texte du bouton est fourni
par le slot par défaut.

```vue
<MarklhorActionButton to="/mon-parcours" direction="right">
    Découvrir mon parcours
</MarklhorActionButton>
```

Les propriétés `to` et `href` sélectionnent respectivement un lien du routeur
et un lien HTML. Sans destination, le composant rend un bouton natif.
`direction` accepte `right`, `left`, `up` et `down`. `symbol` accepte
`chevron` et `pause`. `animated` commande les transitions et `iconOnly`
masque le texte visible. Pour une commande à icône seule, fournir un
`aria-label` explicite.

## Carte des contextes

| Contexte | Route | Responsabilité |
|---|---|---|
| core | Toutes | Navigation, identité, pied de page et thème |
| home | / | Accueil et scène des icônes |
| about (parcours) | /mon-parcours | Chapitres, timeline, Fibonacci et recommandations |
| method | /ma-methode | Ateliers PDCA, cube, carnet et mission secrète |
| site-about | /a-propos | Présentation du site, signature et projets |
| cv | /cv | CV public et téléchargement PDF |
| github | /github | Catalogue local des dépôts publics, filtres et téléchargements |

Le catalogue GitHub utilise un instantané public dans `src/contexts/github/domain/github.repositories.json`.
Les descriptions, domaines et rapports associés sont gérés dans `github.content.js`.
La commande explicite `npm run sync:github` actualise les seules métadonnées publiques.
La navigation et la compilation ne dépendent d’aucun appel à GitHub. Les forks sont
masqués par défaut et disponibles avec le filtre dédié.
| legal | /mentions-legales | Informations légales et confidentialité |

Le routeur conserve les anciens liens de chapitre /a-propos?section=….
Ils sont redirigés vers le parcours. L’entrée historique section=contenu
reste compatible avec les contrôles de navigation existants.
Les routes utilisent des fragments. Le sitemap public référence la racine
du site, les fragments ne constituant pas des pages indexables distinctes.

## Commandes

```bash
npx vitest run   # tests (vitest + jsdom)
npx vite         # dev server (http://localhost:5173, hash router : /#/ et /#/mon-parcours)
npx vite build   # build de production dans dist/
```
