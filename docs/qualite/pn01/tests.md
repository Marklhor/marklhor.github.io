# Plan de tests · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

## T01 · Routes et liens



**Sujet** — Routes et liens

**Niveau** — Intégration

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Monter le vrai routeur. Vérifier sept routes uniques, menu, pied de page, entrée directe, historique et destination du lien du carnet sur origine locale et sous-chemin.

## T02 · Modes, aides et corrigés



**Sujet** — Modes, aides et corrigés

**Niveau** — Vue

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Choisir une hypothèse, changer deux fois de mode, vérifier le verrouillage avant essai puis les indices, les retours de focus et la qualification de l’aide après validation.

## T03 · Six ateliers, huit acquis



**Sujet** — Six ateliers, huit acquis

**Niveau** — Domaine

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Pour chaque atelier, fournir des résultats attendus indépendants du moteur. Rejouer la bonne solution et un contre-exemple. Permuter les propositions. Ajouter des cas de bornes sans réutiliser les constantes du calcul pour les valeurs attendues.

## T04 · Réception du lot



**Sujet** — Réception du lot

**Niveau** — Domaine

**Preuve actuelle** — À écrire

**Scénario à exécuter** — Tester 55 et 56 s, 3 600 et 3 601 s à cycle conforme et une mesure absente. Exemple avec 60 bonnes pièces à 50 s et sans rebut, préparer pendant 600 puis 601 s. Vérifier le classement et la trace.

## T05 · Parc informatique



**Sujet** — Parc informatique

**Niveau** — Domaine + Vue

**Preuve actuelle** — Manuel

**Scénario à exécuter** — Étant donné PC-17 retiré, vérifier création et historique sur trois écrans. Retirer PC-42 pendant la saisie. Vérifier refus, conservation exacte du brouillon et maintien de PC-31.

## T06 · Badges et accès



**Sujet** — Badges et accès

**Niveau** — Vue + domaine

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Étendre le premier badge testé aux six. À cinq réussites, refuser carnet et mission. À six, ouvrir les deux. Recommencer un atelier puis vérifier le verrouillage et les deux modes.

## T07 · Cadre, cube et accessibilité



**Sujet** — Cadre, cube et accessibilité

**Niveau** — Navigateur

**Preuve actuelle** — Manuel

**Scénario à exécuter** — Rejouer les six faces et les trois onglets aux formats 1 600 × 1 100, 1 366 × 768, 390 × 844 et 320 × 720. Tolérance proposée de 1 px à viewport constant. Tester clavier, réduction du mouvement, défilement interne et absence de débordement.

## T08 · Données et PDF



**Sujet** — Données et PDF

**Niveau** — Intégration

**Preuve actuelle** — Manuel partiel

**Scénario à exécuter** — Utiliser un prénom fictif accentué et un brouillon distinctif. Vérifier le stockage, l’absence d’envoi, le PDF avec et sans prénom, six pages lisibles et une trace longue. Un téléchargement seul ne valide pas le contenu.

## T09 · Reprise incohérente



**Sujet** — Reprise incohérente

**Niveau** — Domaine + Vue

**Preuve actuelle** — Échec reproduit

**Scénario à exécuter** — Créer une sauvegarde avec won vrai et log vide. Vérifier un rendu sans exception, aucun faux badge et une explication. Compléter par JSON tronqué, indice hors plage, stockage refusé, reprise valide, annulation et effacement.

## T10 · Dossier secret



**Sujet** — Dossier secret

**Niveau** — Vue + domaine

**Preuve actuelle** — Manuel

**Scénario à exécuter** — Injecter successivement les variantes 0 et 1. Omettre une vue obligatoire, inverser deux réponses, sélectionner le faux motif puis le bon. Vérifier l’accès au plan uniquement à décision valide.

## T11 · Preuves et dépendances



**Sujet** — Preuves et dépendances

**Niveau** — Domaine + navigateur

**Preuve actuelle** — Manuel partiel

**Scénario à exécuter** — Clôturer les six actions, retirer la preuve du plan puis celle des relances. Vérifier la réouverture du lot puis de la recette et la révocation de l’accord. Injecter une dépendance cyclique dans un jeu séparé.

## T12 · Validation et mesure



**Sujet** — Validation et mesure

**Niveau** — Domaine

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Rejouer la suite et l’anomalie manuelle, le refus puis la signature. Tester 44, 45, 46 sur 50, une valeur falsifiée et le passage de J+45 à J+60. Vérifier le taux et le texte du carnet.

## T13 · Catalogue et rapports



**Sujet** — Catalogue et rapports

**Niveau** — Intégration

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Sur fixtures locales, filtrer, afficher les forks et simuler une synchronisation. Vérifier exclusions, destinations, absence de liens indésirables, fiches et contenu des documents autorisés avant diffusion.

## T14 · Sept premières vues



**Sujet** — Sept premières vues

**Niveau** — Navigateur

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Comparer la liste attendue au routeur, ouvrir chaque route en clair et sombre, tester commandes, infobulles, sections, zoom et seuils. Refuser toute route non couverte sans exclusion motivée.

## T15 · Architecture et livraison



**Sujet** — Architecture et livraison

**Niveau** — Processus

**Preuve actuelle** — Partiel

**Scénario à exécuter** — Sur une copie propre de la candidate, contrôler imports et dépendances, lancer npm ci, npm test puis npm run build. Surveiller les avertissements. Archiver les résultats et le test initialement rouge. Ne pas déclencher le déploiement.