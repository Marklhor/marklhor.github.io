# Paramètres · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

## Navigation et identité · Adresse absolue de production du carnet



**Source locale** — core/domain/site.content.js et WorkshopBook.vue:64

**Valeur actuelle** — Adresse absolue de production du carnet

**Propriétaire et décision proposés** — Réutiliser la destination publique /github via le routeur si la fiche doit rester sur le site courant. Vérifier le sous-chemin et le nouvel onglet.

**Contrôle** — T01

## Seuils du pied de page · 220 et 300 px déjà nommés



**Source locale** — core/ui/components/FooterDrawer.vue:11–12

**Valeur actuelle** — 220 et 300 px déjà nommés

**Propriétaire et décision proposés** — Conserver au niveau du composant partagé. Extraire une politique commune seulement si un deuxième composant en a besoin. Garantir apparition < disparition.

**Contrôle** — T14

## Cote · 19,8 et 20,2 mm inclus



**Source locale** — domain/workshops.js:45

**Valeur actuelle** — 19,8 et 20,2 mm inclus

**Propriétaire et décision proposés** — Définir cible 20 mm et tolérance 0,2 mm dans le scénario. Dériver les deux bornes dans une unité adaptée et traduire les séparateurs à la frontière de saisie.

**Contrôle** — T03

## Réception · 60 bonnes pièces, 55 s, 3 600 s



**Source locale** — ui/workshop/catalog.js:14 et mission.js

**Valeur actuelle** — 60 bonnes pièces, 55 s, 3 600 s

**Propriétaire et décision proposés** — Distinguer contrat, besoin et observations. Nommer goodUnits, maxCycleSeconds et maxBatchSeconds. Conserver 52 s, 480 s et 2 rebuts dans le jeu de données.

**Contrôle** — T04

## Calendriers · 4, 5 et masques 9, 6, 3, 7



**Source locale** — ui/workshop/mission.js:103–115

**Valeur actuelle** — 4, 5 et masques 9, 6, 3, 7

**Propriétaire et décision proposés** — Nommer les jours et les pièces obligatoires. Dériver les masques de collections d’identifiants. Le lundi peut être fermé dans une seule variante.

**Contrôle** — T10

## Ateliers et badges · 6 et 6/6



**Source locale** — MethodWorkshop.vue, SkillCube.vue, WorkshopBook.vue et session.js

**Valeur actuelle** — 6 et 6/6

**Propriétaire et décision proposés** — Créer une fonction de domaine hasAllBadges qui vérifie les identifiants attendus du mode courant. Total dérivé du catalogue. Contrôler séparément que le cube dispose de six faces.

**Contrôle** — T06

## Essais et bilan · 8, 9 et 54



**Source locale** — ui/workshop/exercise.js, SkillCube.vue et diagnosis.js

**Valeur actuelle** — 8, 9 et 54

**Propriétaire et décision proposés** — Utiliser la longueur de la suite et ajouter le cas terrain lorsqu’il est présent. Calculer le total des cas validés par atelier. Garder un test indépendant du contrat pédagogique 8 + 1.

**Contrôle** — T03

## Documents · Indice 6 pour Conditions puis 7 et 8 pour les écrans



**Source locale** — ui/workshop/mission.js:102–115 et MissionDocuments.js

**Valeur actuelle** — Indice 6 pour Conditions puis 7 et 8 pour les écrans

**Propriétaire et décision proposés** — Remplacer les positions par des identifiants stables, par exemple conditions, decision et plan. Séparer l’ordre d’affichage de la règle de correction.

**Contrôle** — T10

## Plan et prérequis · 6 actions, indices 0, 1, 2 et 4



**Source locale** — ui/workshop/mission.js:163–233

**Valeur actuelle** — 6 actions, indices 0, 1, 2 et 4

**Propriétaire et décision proposés** — Dériver le total de la liste des actions. Référencer les prérequis par identifiant stable. Le nombre d’actions reste indépendant du nombre de badges.

**Contrôle** — T11

## Enquête simulée · 39 sur 50, seuil 45, J+45 et pas de 15 jours



**Source locale** — domain/simulation.js:60, 215–225, 290–302 et ui/workshop/pilot.js

**Valeur actuelle** — 39 sur 50, seuil 45, J+45 et pas de 15 jours

**Propriétaire et décision proposés** — Regrouper baselineCount, sampleSize, targetCount, firstReviewDay et intervalDays. Calculer la date et le taux. Ne jamais confondre le seuil de 45 avis avec le jour 45.

**Contrôle** — T12

## Effets de la simulation · Gains 4, 1, 1 et 2



**Source locale** — domain/simulation.js:290–302

**Valeur actuelle** — Gains 4, 1, 1 et 2

**Propriétaire et décision proposés** — Conserver la table d’effets dans le modèle de simulation. Tester que deux options alternatives ne doublent pas le même bénéfice et que le total reste plausible.

**Contrôle** — T12

## Brouillon et prénom · 180 et 28 caractères



**Source locale** — ExercisePanel.vue et WorkshopBook.vue

**Valeur actuelle** — 180 et 28 caractères

**Propriétaire et décision proposés** — Conserver ces contraintes dans le module de formulaire ou du carnet, partagé avec la validation et les messages. Vérifier longueur limite, accents et alphabet pris en charge.

**Contrôle** — T08

## Sauvegarde · Clé marklhor.pdca.v17.atelier, deux modes



**Source locale** — ui/workshop/progress.js:4–103

**Valeur actuelle** — Clé marklhor.pdca.v17.atelier, deux modes

**Propriétaire et décision proposés** — Conserver la clé existante dans l’adaptateur. Versionner le format, traduire les anciens indices au chargement et valider avant écriture. Ne pas exposer de clé métier au composant.

**Contrôle** — T09

## Animation du cube · 1 220, 2 207, 2 817, 3 194 et 55 ms



**Source locale** — ui/workshop/motion.js:58–187

**Valeur actuelle** — 1 220, 2 207, 2 817, 3 194 et 55 ms

**Propriétaire et décision proposés** — Regrouper les jalons propres au cube dans son module. Calculer les offsets et vérifier leur ordre. Le temps de navigation entre pages répond à une autre décision.

**Contrôle** — T07

## Style et dimensions · 12 px de marge, 54 et 50 px pour la barre



**Source locale** — ui/workshop/styles.css et SkillCube.vue

**Valeur actuelle** — 12 px de marge, 54 et 50 px pour la barre

**Propriétaire et décision proposés** — Les propriétés CSS --step-inset et --reward-header-height sont déjà locales au bon composant. Réserver les jetons globaux au thème et aux dimensions réellement partagées.

**Contrôle** — T07

## État utilisateur · Choix, essais, badges, dossier, mode, prénom



**Source locale** — ui/workshop/session.js, progress.js et mission.js

**Valeur actuelle** — Choix, essais, badges, dossier, mode, prénom

**Propriétaire et décision proposés** — Créer un état par instance et par mode. Ne jamais stocker de données personnelles, de résultats mutables ou de références DOM dans une constante de module partagée.

**Contrôle** — T09