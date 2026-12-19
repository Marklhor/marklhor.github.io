# Premier affichage et identité publique · W01–W07

Recette locale du 19 décembre 2026, avant les évolutions de navigation.

## Besoin et décision

Le document doit afficher la palette choisie dès que le navigateur peint le HTML. Le rechargement conserve le titre animé, l’entrée des icônes par le bas et le démarrage différé de PhiMotion. La vidéo de référence montre du blanc à 2,94 et 3,03 s. La grille sombre est revenue à 3,15 s.

| Lot | Exigence et réponse | Risque | Preuve |
| --- | --- | --- | --- |
| W01 | Isoler le document avant Vue en retenant les modules | Attribuer le blanc au moteur | Avant correction, Firefox peint #ffffff dans les deux thèmes, même en bloquant le moteur |
| W02 | Placer le fond et color-scheme avant le script externe | Fond initial transparent | Après correction, #14161a ou #faf6ec |
| W03 | Conserver le choix local prioritaire sur la préférence système | Thème inversé ou stockage indisponible | Tests de préférence opposée, valeur invalide et stockage refusé |
| W04 | Ne déclencher aucune transition au démarrage et synchroniser theme-color | Barre du navigateur incohérente | Initialisation et deux bascules testées |
| W05 | Préserver le mouvement d’entrée | Icônes masquées ou apparition prématurée du moteur | Événement byBottom et état pm-active après rechargement |
| W06 | Vérifier les contextes neufs et les rechargements | Régression avec cache ou navigation | Accueil et lien historique #/a-propos, thèmes opposés à 390 et 1440 px |
| W07 | Vérifier développement et compilation avec CSP | Différence de rendu ou déformation | Firefox Playwright, Chrome et Edge. Firefox vérifie 54 ressources graphiques en clair et sombre aux deux largeurs |

Le test ralentit volontairement les modules pour observer une fenêtre reproductible, puis utilise un contexte distinct sans interception pour les rechargements. En production le CSS de la grille peut déjà recouvrir le fond. Le contrôle vérifie la couleur racine et un pixel distinct du blanc. Il ne couvre ni les surfaces internes du navigateur avant réception du HTML, ni les appareils physiques.

## Métadonnées

Le domaine fournit le titre Patrick Nardi · Marklhor, la description et l’adresse https://marklhor.github.io/. Vite génère les balises statiques avant livraison. L’image de partage de 1200 × 630 utilise les polices et la palette locales. Le routeur compose le titre à partir de libellés courts. Les fragments partagent le même document public. Les entrées statiques par page et le sitemap relèvent du chantier de navigation.

## Reproduction

Avec les dépendances PN installées, Firefox Playwright, Chrome et Edge disponibles, exécuter depuis la racine du site les commandes suivantes. Définir PLAYWRIGHT_BROWSERS_PATH si Firefox est installé dans un cache spécifique.

```sh
npm test
node check-first-paint.mjs
npm run build
node check-first-paint.mjs --preview
```

PN_DIST permet de cibler une compilation dédiée. Les tests utilisent leur propre serveur en boucle locale. Le profil de navigation personnel reste indépendant. Le contrôle d’intégrité des sources et les politiques de sécurité sont conservés.
