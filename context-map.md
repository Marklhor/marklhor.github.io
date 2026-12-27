# Carte des contextes du site de présentation

Voir [les règles d’architecture](ARCHITECTURE.md).

| Responsabilité | Emplacement | Limite |
|---|---|---|
| Assemblage Vue et routes | `src/main.js`, `src/app/App.vue`, `src/app/router.js` | Compose les contextes via leurs points d’entrée. |
| Socle commun | `src/core/ui` | Ne dépend ni de la page d’accueil ni du parcours. |
| Accueil | `src/contexts/home/domain` et `ui` | Le domaine fournit le contenu, les libellés et la disposition. HomePage détient la préférence de lecture pour la navigation. TechIconList adapte les images et le cycle de vie Vue. |
| Parcours | `src/contexts/about` | Garde ses données et sa présentation indépendantes de home. |
| CV | `src/contexts/cv` | Présente les compétences, les expériences et les formations. |
| Ma méthode | `src/contexts/method` | Isole les règles des ateliers, la session du visiteur et les adaptateurs du carnet et de la sauvegarde. |
| Présentation | `src/contexts/site-about` | Présentation du site et de ses projets. |
| Dépôts GitHub | `src/contexts/github` | Catalogue public par domaine et espace, archives et rapports associés. |
| Mentions légales | `src/contexts/legal` | Informations légales et confidentialité. |
| Moteur réutilisable | `vendor/phimotion-course/src` | Import dynamique depuis TechIconList. Aucun import de Vue dans le moteur. Voir [la procédure de mise à jour](docs/decisions/phimotion-rc1-migration.md). |

Les tests vivent à proximité des fonctionnalités. Les contextes ne doivent pas importer les détails internes de leurs voisins.

## Commandes

```bash
npm run dev    # serveur dev → http://localhost:5173/  et  /#/mon-parcours
npm test       # vitest run
npm run build  # build de production dans dist/
```

## Repris de la V1 (vanilla) et du site B

- Graphisme dual thème dark/light (tokens `data-theme`), verre dépoli,
  glow aurora + grille, titre aurora, polices Inter/JetBrains/Syncopate.
- Comportements : header replié au scroll (règles `headerTucking` du site B),
  progressbar toujours visible (CSS `animation-timeline` + fallback JS),
  menu plein écran 100vw×100dvh, reveal au scroll (IntersectionObserver),
  thème persisté (localStorage) avec anti-flash inline dans index.html.
- En Vue, la gestion des éléments change : plus de JS qui manipule le DOM à
  la main — `v-model` pour le menu, `v-for` + `:style="{ '--i': i }"` pour la
  cascade des icônes, `computed` pour les variantes de layout, composables
  pour la logique transverse.
