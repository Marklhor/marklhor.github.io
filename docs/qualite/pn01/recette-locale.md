# PN01 · Recette locale de Ma méthode de travail

Cette fiche complète [l’audit initial](audit.md) et [les scénarios](tests.md). La recette porte sur la copie de travail, modifications locales comprises. Elle ne vaut pas validation d’une livraison.

## Où modifier une règle

Dans `src/contexts/method`, partir de la règle et du test qui la décrit.

| Besoin | Source de référence | Contrôle |
|---|---|---|
| Cote, réception, essais libres, enquête et limites des champs | domain/rules.js, domain/reception.js, domain/simulation.js | rules.spec.js, criteria.spec.js |
| Parcours PDCA, résultats et attribution des badges | domain/assessment.js, application/workshop.js | rules.spec.js, MethodWorkshop.spec.js |
| Pièces nécessaires, calendrier et dépendances des preuves | domain/mission.js | criteria.spec.js, rules.spec.js, scripts/check-method.mjs |
| Libellés Vue, fonctions de rendu et métadonnées PDF | domain/*.content.js | architecture.spec.js |
| Reprise V17 et consentement | adapters/progress.js et ui/workshop/progress.js | MethodWorkshop.spec.js |
| Prénom et export du carnet | domain/notebook.js et adapters/notebook.js | criteria.spec.js et recette PDF |
| Mouvement du cube | ui/workshop/motion.js | navigation clavier et contrôle de géométrie |

Les paramètres partagés du métier restent dans le contexte. Chaque instance crée sa session et sépare ses deux modes. Les préférences du navigateur et les effets visuels restent à la périphérie. Les exemples chiffrés du récit sont des données de scénario. Après un changement de seuil, vérifier aussi les exemples et les corrigés rédigés.

## Résultats

- **T01, T14** · Les sept pages passent le contrôle du premier écran aux formats 320 × 568, 390 × 844, 844 × 390, 768 × 1 024, 1 366 × 768 et 1 920 × 1 080. Le contrôle a d’abord échoué sur la méthode et les crédits des polices. Les deux utilisent la directive commune. Le lien du carnet reste sur l’origine courante.
- **T02 à T06** · Les six ateliers aboutissent à six badges dans chacun des modes. Aides et corrigés contrôlés à 320, 390 et 1 366 px. Les interactions tactiles simulées de l’atelier informatique aboutissent à huit essais réussis sur huit à 320 et 390 px.
- **T07, T10 à T12** · Dans Edge à 1 366 × 768 et 390 × 844, les deux clauses sont rejouées en Découverte. Six faces parcourues au clavier. Rechargement après les sept documents, puis après le bilan à J+60. Par scénario, 54 relevés sur les documents et 130 sur le plan et le pilote, sans variation du cadre ni des onglets à taille constante.
- **T08** · Contrôle complémentaire sur la version compilée à 320 et 1 600 px de large, animations réduites. PDF de six pages avec prénom accentué et sans prénom. Texte extrait vérifié pour la présence du prénom ou du titre par défaut et l’absence de valeurs techniques parasites. Le scénario automatisé contrôle l’absence du prénom témoin dans la sauvegarde. Ces contrôles ne remplacent pas une relecture visuelle des six pages.
- **T09** · Avant correction, les tests de reprise ont reproduit des réussites invalides et trois incohérences du dossier. Après correction, la reprise conserve les ateliers valides et suspend la réécriture automatique en cas d’anomalie. Les tests incluent les enregistrements sans numéro de version.
- **T13** · Suite existante du catalogue exécutée. Aucune synchronisation distante ni nouvelle revue documentaire.
- **T15** · 337 tests réussis dans 49 fichiers et compilation Vite réussie. Le test de navigation simule window.scrollTo et vérifie que le routeur demande un retour en haut. Aucun avertissement de jsdom sur cette exécution. Les tests locaux utilisent les dépendances présentes. Ni réinstallation sur copie propre ni exécution sur GitHub Actions.

## Vérification après extraction des textes

La version compilée a fourni six carnets à 1 366, 390 et 320 px en mode Découverte et Défi. Contrôles effectués sur les six pages, le prénom accentué ou le titre anonyme, le titre PDF, l’auteur et le lien des projets. Les aides et les corrigés des six ateliers ont été parcourus à ces trois largeurs. Les contrôles du premier écran des sept pages décrits plus haut proviennent de la recette précédente.

## Rejouer depuis la racine

```powershell
npm test
node check-first-screen.mjs msedge
node scripts/check-method.mjs msedge
```

Les scénarios navigateur utilisent des contextes isolés et un serveur local. La configuration de CI prévoit Chrome. Avant toute future livraison, vérifier que les nouveaux fichiers du contexte, les tests, le script et les licences accompagnent le routeur. Aucun fichier n’a été ajouté à l’index par cette intervention.

## Points de vigilance

Les textes des ateliers, des corrigés, de la mission et du carnet sont regroupés par usage dans le domaine. Le contrôle automatique examine les gabarits Vue et recherche les phrases françaises dans les chaînes JavaScript. Cette détection reste indicative, notamment pour les mots isolés. Les opérateurs PDF, les noms techniques et les coordonnées restent dans l’adaptateur. Les équivalences entre indices historiques et identifiants doivent être conservées lors des migrations. Les résultats mobiles proviennent de l’émulation Edge. Les cotations résiduelles des AMDEC restent à confirmer après essai sur appareil physique et revue de la version candidate.
