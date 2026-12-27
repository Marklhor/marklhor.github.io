# AMDEC fonctionnelle · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

G × O × D sur une échelle de 1 à 4. Priorité A si G = 4 ou score ≥ 32, B si score ≥ 16, C sinon. Cotations initiales proposées. Suivi et risque résiduel dans [le registre](suivi-amdec.csv).

## F01 · Badge sans essai après reprise



**Cas** — UC14

**Objet** — Reprendre la progression

**Défaillance** — Badge sans essai après reprise

**Effet** — Les attestations de progression ne sont plus fiables et le cube échoue au rendu

**Cause** — Le drapeau won est accepté sans valider le journal

**Contrôle actuel** — Contrôles structurels partiels, défaut reproduit

**G** — 4

**O** — 2

**D** — 4

**C** — 32

**Priorité** — A

**Action proposée** — Valider chaque invariant avant restauration et offrir un nouveau départ explicite

**Test** — T09

**Pilote proposé** — Conception

## F02 · Une aide ou un succès passe en Défi



**Cas** — UC02, UC10

**Objet** — Séparer les modes

**Défaillance** — Une aide ou un succès passe en Défi

**Effet** — La réussite autonome devient trompeuse

**Cause** — État ou calcul partagé par erreur

**Contrôle actuel** — Deux listes et test du changement de mode

**G** — 3

**O** — 2

**D** — 2

**C** — 12

**Priorité** — C

**Action proposée** — Rejouer les deux sens avec indices, badges et rechargement

**Test** — T02

**Pilote proposé** — Conception

## F03 · Une réponse erronée obtient le même résultat



**Cas** — UC03, UC04, UC05, UC06

**Objet** — Faire interpréter les observations

**Défaillance** — Une réponse erronée obtient le même résultat

**Effet** — Le visiteur retient une règle fausse

**Cause** — Hypothèse liée à une position dans une liste

**Contrôle actuel** — Huit essais par atelier et énoncés

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Cas indépendants par atelier et permutation des réponses par identifiant

**Test** — T03

**Pilote proposé** — Conception

## F04 · Accepter le lot sur le seul cycle



**Cas** — UC07

**Objet** — Distinguer besoin et exigence

**Défaillance** — Accepter le lot sur le seul cycle

**Effet** — Un retard simulé de 104 s est ignoré

**Cause** — Temps de préparation et rebuts omis

**Contrôle actuel** — Deux critères décrits dans le scénario

**G** — 4

**O** — 2

**D** — 3

**C** — 24

**Priorité** — A

**Action proposée** — Vérifier séparément cycle, débit, seuil exact et donnée manquante

**Test** — T04

**Pilote proposé** — Conception

## F05 · Un correctif masque aussi les anciens tickets



**Cas** — UC08

**Objet** — Préserver les usages existants

**Défaillance** — Un correctif masque aussi les anciens tickets

**Effet** — Historique perdu ou mauvais choix sur tablette

**Cause** — Règle dupliquée selon l’écran

**Contrôle actuel** — Comparaison de vues et défi brouillon

**G** — 3

**O** — 2

**D** — 3

**C** — 18

**Priorité** — B

**Action proposée** — Tester tous les canaux, y compris le retrait après saisie

**Test** — T05

**Pilote proposé** — Conception

## F06 · Le nouveau cas masque une régression



**Cas** — UC09, UC11

**Objet** — Attribuer un badge justifié

**Défaillance** — Le nouveau cas masque une régression

**Effet** — Accès prématuré au carnet ou à la mission

**Cause** — Oubli d’un acquis ou de la justification

**Contrôle actuel** — report().pass, contrôle du message et de la décision

**G** — 4

**O** — 2

**D** — 3

**C** — 24

**Priorité** — A

**Action proposée** — Retirer chaque condition à tour de rôle et garantir zéro gain

**Test** — T06

**Pilote proposé** — Conception

## F07 · Même décision acceptée pour les deux clauses



**Cas** — UC15, UC16

**Objet** — Fonder la décision sur les pièces

**Défaillance** — Même décision acceptée pour les deux clauses

**Effet** — Mauvais raisonnement de réception

**Cause** — Index de variante non maîtrisé

**Contrôle actuel** — qualified et réponses par pièce

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Fixer la variante pour les tests et croiser motifs et décisions

**Test** — T10

**Pilote proposé** — Conception

## F08 · Clôture conservée après retrait d’un préalable



**Cas** — UC17, UC18

**Objet** — Exiger des preuves encore valides

**Défaillance** — Clôture conservée après retrait d’un préalable

**Effet** — Feu vert simulé injustifié

**Cause** — Propagation incomplète des dépendances

**Contrôle actuel** — hasValidProof, resetProof et reopenDocument

**G** — 4

**O** — 2

**D** — 4

**C** — 32

**Priorité** — A

**Action proposée** — Tester la réouverture transitive et la conservation des branches indépendantes

**Test** — T11

**Pilote proposé** — Conception

## F09 · Généraliser sans recette ou sur un ancien score



**Cas** — UC19, UC20

**Objet** — Vérifier avec l’utilisatrice

**Défaillance** — Généraliser sans recette ou sur un ancien score

**Effet** — Le bilan contredit le PDCA

**Cause** — Calcul et décision désynchronisés

**Contrôle actuel** — ready, signed, canDeploy et tests de domaine

**G** — 4

**O** — 2

**D** — 2

**C** — 16

**Priorité** — A

**Action proposée** — Rejouer refus, signature, score incohérent et passage à J+60

**Test** — T12

**Pilote proposé** — Conception

## F10 · Brouillon ou prénom enregistré par défaut



**Cas** — UC13, UC14

**Objet** — Personnaliser sans exposer

**Défaillance** — Brouillon ou prénom enregistré par défaut

**Effet** — Le visiteur perd la maîtrise de sa saisie

**Cause** — Sérialisation trop large

**Contrôle actuel** — Prénom local à la vue, filtre de sérialisation

**G** — 4

**O** — 2

**D** — 4

**C** — 32

**Priorité** — A

**Action proposée** — Définir une liste positive des champs, vérifier stockage et PDF avec une chaîne témoin

**Test** — T08

**Pilote proposé** — Conception

## F11 · Un document retiré redevient accessible via une fiche



**Cas** — UC21, UC22

**Objet** — Accéder au bon justificatif

**Défaillance** — Un document retiré redevient accessible via une fiche

**Effet** — Exposition de contenu non destiné au portfolio

**Cause** — Mauvaise cible après synchronisation

**Contrôle actuel** — Tests des filtres et règles du catalogue

**G** — 4

**O** — 2

**D** — 4

**C** — 32

**Priorité** — A

**Action proposée** — Vérifier les URL finales et les exclusions sur données régénérées hors ligne

**Test** — T13

**Pilote proposé** — Conception