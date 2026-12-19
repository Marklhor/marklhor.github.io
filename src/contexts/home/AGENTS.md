# Site PN · Refonte UX/UI de la Home et protection de PhiMotion

Consigne de Patrick pour le chantier Home. Lis ce fichier avant toute modification, y compris si tu travailles sur les styles globaux. Les chemins relatifs partent de la racine du site.

**Projet autorisé** — `G:\Dev2026\ClaudeCode\site_page-presentation-v2`
**Zone à préserver** — Toute la scène des icônes, de l’espace de vol aux deux boutons inclus. Conserve son emplacement dans la composition, sa géométrie responsive, son apparence et ses interactions.

## Avant de commencer

- Lis `ARCHITECTURE.md` et les composants concernés. Vérifie le chemin, la branche et `git status --short`. La référence est l’état local au début de ta tâche. Des fichiers modifiés et non suivis contiennent déjà du travail validé. Le dernier commit du site ne suffit pas à le reconstituer.
- Relève les dimensions de `.skills-stage`, `.tech-icons` et `.pm-controls` et prends des captures avant/après à tailles identiques, au repos. Compare la géométrie même si la sélection d’icônes varie.
- Utilise le contrôle d’intégrité ci-dessous. Ne réinitialise pas le dépôt, ne nettoie pas les fichiers non suivis et ne remplace pas le projet par une copie distante. Évite les formatages globaux. Ne publie rien sans demande explicite.

## Périmètre des modifications

| Zone | Règle |
|---|---|
| Identité, textes, présentation, appel à l’action, pied de page et décor | Modifiables selon la demande UX/UI. Isole les règles CSS dans les classes des blocs concernés. Préserve la lisibilité, le clavier, les thèmes, le zoom et le défilement mobile. |
| `src/contexts/home/ui/views/HomePage.vue` | Conserve `homePlayback` au niveau du module, les imports de la scène et l’appel Vue ci-dessous. Garde son parent direct `.home__article` dans `.home__hero`, entre identité et présentation. Aucun wrapper, changement de clé, remontage conditionnel ou déplacement de la scène. |
| `src/contexts/home/domain/home.content.js` | Le texte `pitch` peut évoluer. Préserve intégralement `motionControls` et `techIcons`, y compris ordre, chemins, textes alternatifs et effets. |
| `src/contexts/home/ui/home.css` | Préserve les deux règles `.home .tech-icons` et la place de la scène dans la grille. Vérifie l’effet des changements de taille de police, largeur, marges et hauteur sur les parents. |
| `src/core/styles/02-base.css` et `04-components.css` | Préserve `@keyframes byBottom`, les règles des icônes, leurs délais et les variables partagées. Crée des animations distinctes pour le nouveau décor. |
| `vendor/phimotion/` et `G:\Dev2026\ClaudeCode\PhiMotion` | Lecture seule. Aucun changement de code, version, métadonnées, licence, documentation, tests, synchronisation ou régénération. |
| Intégration et ressources | Lecture seule pour `TechIconList.vue`, `iconLayout.js`, les SVG référencés par `techIcons`, les scripts et tests spécialisés listés dans le contrôle ci-dessous. Préserve aussi le plugin `motionSource()` de Vite et le script `test:motion`. |

```vue
<TechIconList :icons="techIcons" :preference="homePlayback" />
```

Suis l’architecture Vue 3 du site. Place les textes dans le domaine, la présentation dans l’UI et les éléments transverses dans `core`. Utilise les API publiques des contextes. Identifiants en anglais, noms explicites, HTML sémantique. Évite le HTML injecté, les scripts externes et les dépendances inutiles. Préserve les tests existants de PhiMotion dans les fichiers partagés.

## Risques de régression indirecte

1. **Espace de vol.** Le canevas et `.pm-cloud::before` dépassent la rangée de 60 px sous 900 px et de 88 px dès 900 px. Préserve cet espace interactif. La rangée mobile déborde aussi latéralement. Aucun rognage, masque, superposition ou décor qui intercepte les gestes. Applique `pointer-events: none` aux seuls ornements non interactifs.
2. **Styles.** Évite les sélecteurs larges sur les images, SVG, listes, boutons et canevas. Ne surcharge pas `.skills-stage`, `.tech-icons*`, `.pm-*`, `--pm-*` ou `--columns`. Vérifie les contextes d’empilement créés par les transformations, filtres, opacités et positions des ancêtres. Le composant contient aussi des styles globaux de l’identité sous 600 px. Ajuste l’identité dans son propre périmètre.
3. **Gestes.** Préserve le défilement vertical et le zoom en mode normal et le comportement du jeu libre. Aucun gestionnaire global qui capture ou annule les événements du pointeur, y compris lors d’un geste commencé hors de la rangée. Préserve les deux commandes, leur focus et leurs libellés accessibles.
4. **Cycle de vie.** Le démarrage attend la fin de `byBottom`. Préserve l’apparition initiale, le chargement conditionnel, le repli HTML, la réduction des animations et le choix lecture/pause entre les routes. Ne pilote pas le moteur depuis un nouveau composant.

Si une demande UX/UI implique de changer la scène, termine les parties indépendantes et décris le conflit à Patrick avant de toucher à la zone protégée.

## Contrôle local d’intégrité · PowerShell

Exécute ce premier bloc au début et à la fin du chantier pour charger la fonction dans chaque session.

```powershell
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath 'G:\Dev2026\ClaudeCode\site_page-presentation-v2'
function Get-PhiMotionHomeInventory {
    $paths = @(
        'vendor/phimotion', 'src/contexts/home/ui/components/TechIconList.vue',
        'src/contexts/home/domain/iconLayout.js', 'motion-source.js',
        'motion-isolation-hosts.js', 'check-motion.mjs', 'check-motion-isolation.mjs',
        'check-motion-qualification.mjs', 'src/contexts/home/__tests__/iconLayout.spec.js',
        'src/contexts/home/__tests__/motionIsolation.spec.js'
    )
    $data = Get-Content -Raw -LiteralPath 'src/contexts/home/domain/home.content.js'
    $paths += [regex]::Matches($data, '/assets/img/[^"]+\.svg') |
        ForEach-Object { 'public' + $_.Value }
    Get-ChildItem -LiteralPath $paths -File -Recurse -Force |
        Sort-Object FullName -Unique | ForEach-Object {
            '{0}  {1}' -f (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash, $_.FullName
        }
}
```

Avant toute édition, génère la référence une seule fois et conserve le chemin affiché.

```powershell
$baseline = New-TemporaryFile
Get-PhiMotionHomeInventory | Set-Content -LiteralPath $baseline.FullName -Encoding utf8
$baseline.FullName
```

Après les modifications, depuis la même racine, remplace le chemin ci-dessous par celui affiché. Une comparaison vide indique que les fichiers inventoriés sont inchangés. Inspecte séparément les portions protégées des fichiers partagés et les styles calculés.

```powershell
$reference = Get-Content -LiteralPath '<chemin temporaire initial>'
Compare-Object $reference @(Get-PhiMotionHomeInventory)
git status --short
git diff --check
```

En cas d’écart, identifie son origine. Corrige uniquement tes propres changements. Signale les changements concurrents sans les écraser.

## Recette avant livraison

Depuis la racine du site, exécute dans l’ordre les commandes suivantes. Le contrôle navigateur utilise Chrome et le dossier de compilation `dist-phimotion`. Utilise une copie de travail isolée si ce dossier contient des résultats à conserver.

```powershell
npm.cmd test
npm.cmd run build -- --outDir dist-phimotion
npm.cmd run test:motion
```

- Vérifie une seule rangée à 320, 390, 800, 899, 900, 1 199, 1 200, 1 201 et 1 440 px. Contrôle les écrans bas, le texte agrandi, les deux thèmes et la réduction des animations.
- Essaie le balayage rapide depuis l’extérieur, la décomposition, la capture au-dessus de la ligne, le retour et la reprise en vol. Contrôle pause, jeu libre, lecture, défilement tactile, navigation vers `/a-propos` puis retour. Aucune icône masquée, image fantôme ou commande inaccessible.
- Dans le compte rendu, liste les fichiers modifiés, le résultat de la comparaison, les tests exécutés et les vérifications restantes. Distingue tactile émulé et appareil physique.
