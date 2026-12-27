# PN01 · Revue de conception et de qualité
Portfolio Vue 3 · Sept routes · Étude approfondie de Ma méthode de travail · Base locale 28f578e avec modifications non intégrées

## Décision proposée
Conserver Vue 3, Vue Router, Vitest et les sept contextes. Corriger la reprise des sauvegardes incohérentes en premier, puis sécuriser la livraison et les parcours tardifs. Je déconseille de présenter la migration comme entièrement conforme aux règles du dépôt à ce stade.

L’affichage est natif Vue. L’organisation du métier reste partielle. Le premier investissement utile consiste à rendre une règle vérifiable indépendamment de l’écran qui la présente. La règle « un badge doit pouvoir être justifié » traverse la sauvegarde, le cube et le carnet.

## Périmètre et preuves
- Référentiel local lu dans ARCHITECTURE.md, context-map.md, README.md et docs/decisions/about-fibonacci-cdc-amdec.md. Les consignes AGENTS.md de home restent propres à home. Le contrat global place les textes dans domain, impose les API publiques et sépare présentation et métier.
- Inspection statique des imports relatifs littéraux des JS et scripts Vue sous src, hors tests. Recherche de fragments textuels de trois lettres ou plus dans les templates Vue. Cette mesure ne compte ni les attributs ni les textes des fonctions de rendu et ne remplace pas une revue humaine.
- Exécution locale de Vitest sur l’arbre de travail. 293 tests réussis dans 46 fichiers. Parmi eux, sept tests dans deux fichiers du contexte method. Ce ratio ne mesure ni la couverture de lignes ni la qualité du TDD.
- Nouvelle reproduction Edge isolée pour T09. Les contrôles Edge antérieurs de la même session portent sur les six ateliers, les deux modes, les deux carnets et la mission jusqu’à J+60. Quatre formats de 320 à 1 600 px ont servi au contrôle de stabilité. Les mobiles étaient émulés. Les scénarios manuels ne font pas tous partie de la suite du dépôt.
- La revue vise le code local et le processus de livraison déclaré. Pas de nouvelle validation sur appareil physique, de revue complète des fichiers publics ou de déploiement. Aucun taux d’incident réel disponible. Les estimations AMDEC sont à arbitrer avec Patrick.

## Défaut reproduit · UC14 · F01 et P01
Dans une session Edge jetable, créer une sauvegarde initiale. Conserver un journal vide et simuler une ancienne donnée incohérente en positionnant uniquement won à vrai sur le premier atelier du mode Découverte. Recharger la page. Les six choix restent présents, l’écran affiche « Bilan de mission », mais le compteur du cube manque. Edge signale une lecture impossible de la propriété m.

La validation de ui/workshop/progress.js accepte une étape initiale sans essai. Le calcul traces de ui/components/SkillCube.vue, lignes 61 à 81, suppose qu’un atelier gagné contient forcément un dernier essai et lit log.at(-1).m. Cette combinaison a été provoquée pour le test. Aucune preuve qu’une utilisation normale la produise.

Réponse proposée · décoder avant de modifier la session, vérifier les identifiants et les indices, rejouer les critères du badge à partir des preuves disponibles. Si une preuve manque, isoler la partie incohérente et expliquer la récupération. Préserver les autres acquis vérifiables et demander confirmation avant d’effacer. Protéger également le rendu contre une trace absente. Un contrôle facultatif sur le dernier élément seul laisserait subsister le faux badge.

## Clean Code et composants Vue
- Conforme sur le mécanisme de rendu. Dix fichiers .vue dans method, fonctions de rendu Vue avec h pour les écrans complexes, données réactives et état fourni par instance. Le rendu des ateliers ne repose plus sur innerHTML ou un Shadow DOM. L’utilisation d’un canvas pour mesurer le PDF est légitime.
- Écart vérifié sur les libellés. Huit des dix fichiers .vue de method contiennent des textes directs. Exemple dans CycleBoard.vue autour des lignes 82 à 101 et dans MethodPage.vue. Les fonctions de rendu exercise.js et lessonViews.js contiennent aussi des paragraphes. Extraire les textes et leurs variantes dans domain, laisser les composants gérer structure et interactions. Les nombres et unités des phrases doivent être produits à partir du scénario.
- Le seuil de taille est un signal. Le corps de choose occupe session.js:182–384, renderExercise s’étend sur exercise.js:4–829 et createPilot sur pilot.js:5–1000, fonctions internes incluses. Séparer observation, décision, restitution et génération du document selon leurs raisons de changer. Garder les petits boutons spécialisés locaux quand leur sémantique est spécifique.
- Les noms s, d, h, m, p et les suffixes historiques files9, history13 ou impact12 obligent à relire le contexte. Employer par exemple currentAttempt, hypothesisId, prototypeId et forecastId dans le modèle. Traduire les clés V17 à la frontière de sauvegarde. Renommer aveuglément les clés persistées casserait la reprise.
- La session reçoit ses services par plusieurs Object.assign en fin de session.js. Des dépendances sont disponibles seulement après initialisation. Exposer des commandes explicites et des valeurs calculées en lecture seule. Garder provide/inject au niveau de la page. Éviter les accès transverses à un grand objet mutable.
- Les règles de styles sont préfixées par method-host et les animations ont leur espace de noms. Le fichier cumule de nombreux points de rupture et des reprises successives de .dial. Regrouper les règles du cube, des exercices et de la mission par composant, avec une base mobile et un test de géométrie avant chaque extraction. Conserver les infobulles et les noms accessibles des commandes à icône seule.

## DDD et architecture du portfolio
- Les sept entrées se composent dans src/app/router.js. Le chargement de method est différé et son entrée publique expose les routes. Aucun import relatif littéral direct entre deux contextes, de core vers contexts ou de domain vers ui n’a été relevé par le contrôle. Ce résultat porte uniquement sur les motifs inspectés.
- Quatre chemins à normaliser dans les imports JS. src/app/router.js:12 vise directement pageMetadata.js. Exposer d’abord ce module depuis core/domain/index.js. Les domaines about et github importent directement site.content.js alors que le point d’entrée le réexporte. AboutCourseSite.vue importe le fichier interne useTheme déjà exporté par core/ui. Les imports de styles de main.js sont le chargement attendu du socle.
- Le moteur domain/simulation.js sépare déjà une partie des décisions et des mesures. En revanche, la durée de lot et le parcours de la demande résident dans ui/workshop/catalog.js. L’accord final et les dépendances des preuves sont dans ui/workshop/mission.js:220–258. Le gain du badge est dans ui/workshop/session.js:266. Ces règles sont testables hors navigateur et devraient appartenir au domaine.
- L’atelier, le dossier et le pilote sont trois ensembles de règles du contexte method. Les séparer en modules internes suffit aujourd’hui. Le socle commun garde les liens, le thème, les contrôles génériques et les composants partagés. Ni les badges ni le calcul d’un lot industriel ne doivent remonter dans core.
- La carte context-map.md omet method et cv. L’arborescence d’ARCHITECTURE.md omet method et github. Le routeur est la référence pour la liste effective des pages. Mettre ces documents à jour au moment de figer les frontières.

## Architecture cible et choix de patterns
- Domaine · fonctions pures pour évaluer un essai, attribuer un badge, qualifier le dossier, déterminer les preuves valides et autoriser la généralisation. Les données de référence restent séparées des décisions. Aucun import de Vue, du navigateur ou du PDF.
- Application · une commande par intention métier, par exemple valider une preuve. Elle reçoit la session et la règle, retourne le nouvel état et les motifs. L’écran choisit comment annoncer le résultat et où déplacer le focus.
- Interface · composants Vue et composables pour le clavier, les gestes, les états d’affichage, le thème et le focus. Afficher les résultats du domaine, sans recalculer une règle dans la vue du cube ou dans le carnet.
- Adaptateurs · accès à localStorage avec conversion V17, génération PDF à partir d’un bilan commun, choix de scénario injecté pour les tests. Les lectures et écritures restent indépendantes des décisions.
- À retenir maintenant · Strategy pour les six variantes de calcul déjà portées par run et simulate. Une signature partagée et des objets simples suffisent. Adapter pour la persistance et le PDF. Une petite table de transitions pour rendre explicites les passages autorisés et les retours du PDCA, avec une fonction de garde par transition.
- À retenir pour le plan · un graphe de prérequis nommé et validé, associé à des prédicats purs. Plan, mesures et calendrier précèdent la performance du lot. Correction des relances précède l’accord utilisateur. L’accord final exige le dossier qualifié, les six preuves encore valides et la décision affirmative. Vérifier les cycles à la création du catalogue.
- À différer · Pinia tant qu’aucun autre contexte n’a à modifier la même session, bus global, singleton mutable, hiérarchie de classes par atelier, CQRS et journal d’événements complet. Le besoin actuel de reprise est couvert par une sauvegarde validée et versionnée.

## Paramètres et variables globales
Une valeur doit avoir un propriétaire et une unité. Centraliser une décision une fois, au niveau le plus étroit où elle est partagée. Des constantes exportées et immuables conviennent aux règles stables. Un catalogue de scénario fournit les valeurs variables. Les totaux et pourcentages se calculent. Les états du visiteur restent locaux à une instance.

Exemple à conserver · le seuil de 45 réponses favorables et le premier bilan au jour 45 ont aujourd’hui la même valeur. Modifier le délai ne doit jamais changer le seuil de réussite. De même, six faces, six actions et six pages PDF correspondent à trois contrats indépendants. Les constantes globales SIX et FORTY_FIVE feraient perdre le sens de ces décisions.

Lorsqu’une valeur change, contrôler la règle, la simulation, la phrase visible, le corrigé, le PDF et les tests. Une valeur attendue indépendante et compréhensible dans un test de référence évite de reproduire la même erreur des deux côtés. Les coordonnées SVG, les indices de boucle et les détails de rendu locaux ne justifient pas un catalogue fonctionnel global.

## TDD et assurance qualité
Le dépôt apporte des preuves de tests. Leur existence ne prouve pas l’ordre rouge, vert, refactorisation. Pour la migration observée, plusieurs tests de montage ont été écrits après l’implémentation. Ce sont des tests de caractérisation et de non-régression. Le contexte method est encore non suivi, donc aucun historique de ce contexte ne permet de conclure à un TDD systématique.

Les trois tests de method.spec.js couvrent les accès, une anomalie manuelle et le verrou de généralisation. Les quatre tests de MethodWorkshop.spec.js couvrent les six entrées, les modes, la reprise nominale et un premier badge. Ils ne constituent pas une recette exhaustive. La suite actuelle signale aussi des avertissements de routeur dans SiteMenu et SiteIdentity et un scrollTo non implémenté dans l’environnement de test.

Premier cycle recommandé · écrire T09 en échec sur un jeu de données isolé. Vérifier le refus d’un badge sans trace et la conservation des ateliers valides. Écrire ensuite le plus petit correctif de décodage et de rendu. Rejouer T09 et la reprise normale. Extraire enfin la validation pure et relancer tous les tests. Conserver la sortie avant et après dans la revue.

## Ordre de traitement proposé
1. Avant intégration · traiter T09 et vérifier le périmètre Git. git ls-files src/contexts/method retourne zéro fichier suivi dans l’état observé. Une livraison partielle du routeur sans le dossier casserait la construction. Le dépôt existant reste inchangé par cette revue hors documentation.
2. Avant diffusion · couvrir la septième route dans check-first-screen.mjs:33. Ajouter la recette versionnée des deux clauses, des preuves et de la reprise à mi-parcours. La CI pages.yml lance tests, compilation et contrôles spécialisés. L’existence d’un script local ne garantit pas son exécution en CI.
3. Par petits changements · extraire la politique des badges, les calculs des ateliers et le graphe du plan. Remplacer les indices métier et les textes directs, puis isoler les adaptateurs et normaliser les imports.
4. Vérifier et ajuster · rejouer les 15 familles de contrôles, documenter les preuves, faire relire les règles et réévaluer les AMDEC. La publication du portfolio reste hors périmètre.

## Lecture des trois AMDEC
La fonction décrit ce que le visiteur cherche à faire. Le produit correspond au logiciel qui rend ce service. Le processus couvre la conception, les essais, l’intégration et la diffusion du portfolio. La mission industrielle reste fictive. Les trois registres ne constituent pas une qualification industrielle réelle.

Échelle de 1 à 4 reprise de la décision locale about-fibonacci-cdc-amdec. Gravité G · gêne, effort supplémentaire, objectif manqué, perte de données ou décision incorrecte majeure. Occurrence O · exceptionnelle, possible, plausible à plusieurs reprises, fréquente. Difficulté de détection D · immédiate, contrôle simple, scénario ciblé, défaut latent. C = G × O × D, de 1 à 64.

Seuils de travail proposés · A si C ≥ 32 ou G = 4, B si C ≥ 16, C sinon. Une anomalie avérée et une condition de livraison passent avant le classement numérique. Les scores sont des estimations initiales tenant compte des contrôles connus, sans fréquence mesurée. Ne pas additionner des risques liés entre les trois registres. Le risque résiduel reste à coter après réalisation et vérification, avec date et preuve.

Les cas et tests décrivent les attentes et les variantes à couvrir. Le statut Partiel indique qu’une partie seulement de la preuve est disponible. Les rôles indiqués sont proposés, sans affectation nominative ni échéance imposée.

## Dossier de travail

- [Cas d’utilisation](cas-utilisation.md) · 25
- [Paramètres](parametres.md) · 16
- [Plan de tests](tests.md) · 15
- [AMDEC fonctionnelle](amdec-fonctionnelle.md) · 11
- [AMDEC produit](amdec-produit.md) · 11
- [AMDEC processus](amdec-processus.md) · 10
- [Suivi des trois AMDEC](suivi-amdec.csv) · CSV UTF-8 séparé par des points-virgules
- [Lecture interactive](index.html)
