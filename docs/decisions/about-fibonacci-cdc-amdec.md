# À propos — étude de l’identité Fibonacci et de l’intégration PhiMotion

> Étude historique. L1–L12 réactive F5 avec une instance locale, un cycle ordonné et un jeu libre facultatif. Le [contrat actuel](./contrat-ux-phimotion.md) remplace les anciennes décisions de désactivation et les paramètres historiques ci-dessous.

## Périmètre et hypothèses

La page conserve le parcours vertical sous 1 200 px et le parcours serpentin à partir de 1 200 px. L’identité de la Home et sa scène interactive restent sous la responsabilité du contexte Home. La version locale de PhiMotion est 0.1.0-alpha.5, sous MPL-2.0. Son interface publique createPhiMotion(root, settings, onState) utilise les images d’un conteneur comme textures et expose notamment play, pause et destroy.

Cette étude concerne une illustration décorative autonome de la page À propos. Le choix de présentation reste réversible. Les textes biographiques et les témoignages restent inchangés. Les références aux risques sont propres à cette intervention.

## CdCF — cahier des charges fonctionnel

| Réf. | Fonction attendue | Critère d’acceptation | Priorité |
|---|---|---|---|
| F1 | Lire le parcours selon le format adapté | Parcours vertical sous 1 200 px, serpentin à partir de 1 200 px, ordre chronologique conservé | Obligatoire |
| F2 | Accéder rapidement aux chapitres | Sommaire utilisable au clavier et au toucher, indication de la section courante, liens partageables | Obligatoire |
| F3 | Consulter les recommandations | Retournement au clavier ou au toucher, lien indépendant, commandes précédent/suivant et sélection accessibles | Obligatoire |
| F4 | Percevoir une identité inspirée de Fibonacci | Suite 1, 1, 2, 3, 5 lisible, composition de carrés orange et bleu cohérente avec la Home | Souhaité |
| F5 | Animer cette composition avec PhiMotion | Animation déclenchée volontairement, pause et reprise disponibles, affichage statique si le mouvement est réduit ou le moteur indisponible | Souhaité |
| F6 | Préserver le site existant | Aucun changement de la scène Home, du moteur fourni ou des contenus biographiques, fonctionnement dans les deux thèmes | Obligatoire |
| F7 | Garder une page rapide et utilisable | Un seul format du parcours monté à la fois, aucune dépendance externe ajoutée, absence de débordement horizontal aux largeurs testées | Obligatoire |

## CdCT — cahier des charges technique

| Réf. | Réponse technique | Vérification prévue |
|---|---|---|
| T1 | Contexte About, contenu dans domain, composants Vue dans ui, styles limités aux classes about__ | Revue des fichiers et tests Vue |
| T2 | Chargement conditionnel selon la media query 1 200 px, renouvellement des observateurs lors du changement de format | Tests de changement de largeur et mesures du DOM |
| T3 | Navigation de route par paramètre section validé sur une liste de chapitres, focus du titre et marge de défilement | Navigation directe, clavier, retour et répétition |
| T4 | Bouton de retournement séparé du lien, faces inactives inertes, flèches limitées à la zone du carrousel | Tests clavier et inspection de l’arbre accessible |
| T5 | Adaptateur local autour de createPhiMotion, import à la demande, mode non interactif, libération à la destruction | Essais lecture, pause, repli et changement de préférence de mouvement |
| T6 | Images SVG locales statiques et légères, aucun script injecté, politique de sécurité existante conservée | Build et vérification des requêtes et des erreurs navigateur |
| T7 | Mesures avant/après sur Chrome aux mêmes tailles et dans le même environnement de développement | Nombre de nœuds, temps de chargement observés et géométrie Home |

## Analyse de la réponse technique

Une décoration CSS seule serait moins coûteuse et offrirait un contrôle complet de la trajectoire. PhiMotion apporte une continuité visuelle et réutilise une interface existante. Son contrat est celui d’une scène de textures sur canevas, avec des règles propres à la physique et à la permutation. L’illustration About est donc isolée, sans interaction directe avec le pointeur. Le moteur est chargé uniquement à la demande. Les carrés représentent les premiers termes de la suite et restent lisibles à l’arrêt. Cette intégration ne modifie ni le moteur ni ses ressources Home. L’animation exacte dépend du moteur et de son état de qualité. Elle ne constitue pas un tracé mathématique garanti de la spirale d’or.

## AMDEC de la proposition

Échelle qualitative de 1 à 4, où 4 représente une gravité forte, une occurrence fréquente ou une détection difficile. La criticité indicative est G × O × D. Les notes sont des estimations de conception et ne remplacent pas des mesures d’usage.

| Mode de défaillance | Effet | G | O | D | Criticité initiale | Mesure prévue | Risque résiduel à vérifier |
|---|---|---:|---:|---:|---:|---|---|
| Animation coûteuse | Ralentissement sur mobile | 3 | 3 | 2 | 18 | Démarrage volontaire, import différé, pause, contrôle de qualité du moteur | Mesures navigateur et essais sur appareil réel |
| Mouvement gênant | Inconfort ou distraction | 3 | 2 | 2 | 12 | Respect de prefers-reduced-motion, affichage statique, commande de pause | Vérifier le changement de préférence en cours de lecture |
| Modification indirecte de Home | Régression de la scène protégée | 4 | 2 | 2 | 16 | Classes locales, aucun changement vendor ou Home, comparaison SHA-256 et géométrie | Vérifier les contrôles d’intégrité et les tests motion |
| Commande inaccessible | Recommandation ou navigation difficile à utiliser | 3 | 3 | 2 | 18 | Boutons et liens distincts, focus visible, navigation locale, tests clavier | Contrôle du focus et des liens dans les deux formats |
| Échec de chargement du canevas | Illustration indisponible | 2 | 2 | 2 | 8 | Images statiques visibles et gestion de l’échec d’import | Essai avec import ou canevas indisponible |
| Rupture au seuil de largeur | Perte de position ou observateur résiduel | 3 | 2 | 3 | 18 | Nettoyage des observateurs et restauration du chapitre courant lorsque possible | Redimensionnement dans les deux sens |
| Ressource externe ou texte injecté | Risque de sécurité et de confidentialité | 4 | 1 | 2 | 8 | Ressources locales, interpolation Vue, conservation de la CSP | Contrôle des requêtes et du build |

Les risques de performance sur un appareil physique et les usages avec lecteurs d’écran restent à confirmer par des essais dédiés. Les résultats techniques de la recette sont consignés dans le compte rendu de réalisation.
