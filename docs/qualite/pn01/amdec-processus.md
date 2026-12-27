# AMDEC processus · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

G × O × D sur une échelle de 1 à 4. Priorité A si G = 4 ou score ≥ 32, B si score ≥ 16, C sinon. Cotations initiales proposées. Suivi et risque résiduel dans [le registre](suivi-amdec.csv).

## R01 · Le contexte method manque dans une copie propre



**Cas** — UC25

**Objet** — Constituer la livraison

**Défaillance** — Le contexte method manque dans une copie propre

**Effet** — Le routeur ne peut pas charger la page

**Cause** — Répertoire non suivi et routeur modifié localement

**Contrôle actuel** — git status et git ls-files ont révélé l’écart

**G** — 4

**O** — 3

**D** — 1

**C** — 12

**Priorité** — A

**Action proposée** — Inventorier sources, tests et licences avant intégration. Construire depuis une copie propre de la candidate

**Test** — T15

**Pilote proposé** — Qualité

## R02 · Un correctif ne possède aucun exemple en échec



**Cas** — UC25

**Objet** — Spécifier avant de corriger

**Défaillance** — Un correctif ne possède aucun exemple en échec

**Effet** — Une erreur peut réapparaître sans signal

**Cause** — Vérification après développement seulement

**Contrôle actuel** — Tests présents, chronologie TDD non démontrée

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Conserver la preuve rouge puis verte du même scénario dans la revue

**Test** — T15

**Pilote proposé** — Qualité

## R03 · La nouvelle page échappe au contrôle visuel



**Cas** — UC01, UC23

**Objet** — Qualifier la navigation

**Défaillance** — La nouvelle page échappe au contrôle visuel

**Effet** — Une régression passe sur la septième route

**Cause** — Liste manuelle de six routes dans check-first-screen

**Contrôle actuel** — Écart constaté par lecture

**G** — 4

**O** — 3

**D** — 4

**C** — 48

**Priorité** — A

**Action proposée** — Comparer la liste des routes publiques au manifeste de tests, inclure Ma méthode et ses états

**Test** — T14

**Pilote proposé** — Qualité

## R04 · Une seule des deux clauses est réellement exercée



**Cas** — UC15, UC16

**Objet** — Préparer les scénarios

**Défaillance** — Une seule des deux clauses est réellement exercée

**Effet** — Le second chemin reste sans preuve

**Cause** — Choix aléatoire du dossier

**Contrôle actuel** — Deux chemins vus lors de séances distinctes

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Fournir deux jeux de données déterministes et imposer les deux au contrôle

**Test** — T10

**Pilote proposé** — Qualité

## R05 · Le parcours complet n’est plus rejoué après changement



**Cas** — UC17, UC18, UC19, UC20

**Objet** — Automatiser la recette

**Défaillance** — Le parcours complet n’est plus rejoué après changement

**Effet** — Un blocage tardif est découvert par le visiteur

**Cause** — Scénarios Edge ponctuels hors suite versionnée

**Contrôle actuel** — Sept tests du contexte, revue de la CI

**G** — 4

**O** — 3

**D** — 4

**C** — 48

**Priorité** — A

**Action proposée** — Conserver un parcours déterministe jusqu’à J+60 et une reprise à mi-chemin dans la suite

**Test** — T11

**Pilote proposé** — Qualité

## R06 · Diffusion d’une donnée non prévue



**Cas** — UC13, UC21, UC22

**Objet** — Relire les documents

**Défaillance** — Diffusion d’une donnée non prévue

**Effet** — Retrait urgent du contenu

**Cause** — Relecture centrée sur la fiche au lieu du fichier

**Contrôle actuel** — Contrôle éditorial nécessaire, fichiers non réaudités ici

**G** — 4

**O** — 1

**D** — 4

**C** — 16

**Priorité** — A

**Action proposée** — Relire fichier, métadonnées et destination avant accord de publication

**Test** — T13

**Pilote proposé** — Qualité

## R07 · Un import interne contourne le point d’entrée



**Cas** — UC25

**Objet** — Respecter les limites DDD

**Défaillance** — Un import interne contourne le point d’entrée

**Effet** — Refactorisation transverse fragile

**Cause** — Règle décrite mais import profond toujours possible

**Contrôle actuel** — Quatre accès directs observés

**G** — 2

**O** — 3

**D** — 2

**C** — 12

**Priorité** — C

**Action proposée** — Contrôle AST des imports relatifs, exception explicite pour les styles d’amorçage

**Test** — T15

**Pilote proposé** — Qualité

## R08 · Un seuil change sans mise à jour des preuves



**Cas** — UC03, UC07, UC20

**Objet** — Gérer une modification de règle

**Défaillance** — Un seuil change sans mise à jour des preuves

**Effet** — Incohérence entre calcul, texte, PDF et corrigé

**Cause** — Pas d’inventaire par propriétaire

**Contrôle actuel** — Plusieurs littéraux identifiés

**G** — 3

**O** — 3

**D** — 4

**C** — 36

**Priorité** — A

**Action proposée** — Exiger un test de borne, un cas contraire et la revue des supports affectés

**Test** — T04

**Pilote proposé** — Qualité

## R09 · Une migration écrase une sauvegarde encore récupérable



**Cas** — UC14, UC25

**Objet** — Maintenir les sauvegardes

**Défaillance** — Une migration écrase une sauvegarde encore récupérable

**Effet** — Perte des acquis

**Cause** — Écriture avant validation du nouveau format

**Contrôle actuel** — Clé V17 existante, absence de scénario de migration démontré

**G** — 4

**O** — 2

**D** — 3

**C** — 24

**Priorité** — A

**Action proposée** — Tester une fixture V17 avant chaque évolution. Prévoir retour arrière et accord avant effacement

**Test** — T09

**Pilote proposé** — Qualité

## R10 · Un verdict vert masque un avertissement utile



**Cas** — UC23, UC25

**Objet** — Interpréter les résultats

**Défaillance** — Un verdict vert masque un avertissement utile

**Effet** — Problème de navigation non testé

**Cause** — Doubles de routeur et défilement incomplets sous jsdom

**Contrôle actuel** — Avertissements constatés pendant Vitest

**G** — 2

**O** — 3

**D** — 3

**C** — 18

**Priorité** — B

**Action proposée** — Configurer routeur et défilement de test. Faire échouer la suite sur nouvel avertissement inattendu

**Test** — T15

**Pilote proposé** — Qualité