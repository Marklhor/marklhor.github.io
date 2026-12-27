# AMDEC produit · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

G × O × D sur une échelle de 1 à 4. Priorité A si G = 4 ou score ≥ 32, B si score ≥ 16, C sinon. Cotations initiales proposées. Suivi et risque résiduel dans [le registre](suivi-amdec.csv).

## P01 · État partiel incompatible avec le rendu



**Cas** — UC14

**Objet** — Stockage local

**Défaillance** — État partiel incompatible avec le rendu

**Effet** — TypeError à la lecture du dernier essai

**Cause** — Absence de validation croisée entre won, log et mode

**Contrôle actuel** — Erreur reproduite en session isolée

**G** — 4

**O** — 2

**D** — 4

**C** — 32

**Priorité** — A

**Action proposée** — Introduire un décodeur versionné, contrôler les indices puis reconstruire les acquis

**Test** — T09

**Pilote proposé** — Développement

## P02 · Le texte diverge du calcul



**Cas** — UC01, UC09

**Objet** — Catalogue pédagogique

**Défaillance** — Le texte diverge du calcul

**Effet** — Le corrigé semble arbitraire

**Cause** — Déclarations dispersées entre domaine et UI

**Contrôle actuel** — Relecture humaine et exemples

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Assembler un catalogue unique par identifiants, valider sa complétude au test

**Test** — T03

**Pilote proposé** — Développement

## P03 · Compteur différent de la condition d’accès



**Cas** — UC11, UC13, UC17

**Objet** — Compteurs et seuils

**Défaillance** — Compteur différent de la condition d’accès

**Effet** — Récompense bloquée ou affichage trompeur

**Cause** — Même chiffre employé pour ateliers, actions et pages

**Contrôle actuel** — Parcours nominal 6/6 déjà joué

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Dériver les totaux de leurs collections distinctes et garder le contrat des six faces

**Test** — T06

**Pilote proposé** — Développement

## P04 · Un cycle de prérequis provoque une récursion sans fin



**Cas** — UC15, UC18

**Objet** — Dépendances du plan

**Défaillance** — Un cycle de prérequis provoque une récursion sans fin

**Effet** — Plan inutilisable

**Cause** — hasValidProof récursif sur indices sans garde de cycle

**Contrôle actuel** — Graphe actuel lu, sans boucle constatée

**G** — 4

**O** — 1

**D** — 3

**C** — 12

**Priorité** — A

**Action proposée** — Contrôler références et absence de cycle sur un graphe fictif et le graphe réel

**Test** — T11

**Pilote proposé** — Développement

## P05 · Fenêtre ou barre des onglets instable



**Cas** — UC12, UC15, UC17

**Objet** — Dialogue Vue et styles

**Défaillance** — Fenêtre ou barre des onglets instable

**Effet** — Perte du repère de lecture

**Cause** — Hauteurs concurrentes et retour à la ligne

**Contrôle actuel** — Mesures Edge précédentes stables après correction

**G** — 2

**O** — 2

**D** — 2

**C** — 8

**Priorité** — C

**Action proposée** — Conserver un test navigateur des coordonnées y compris pendant le défilement

**Test** — T07

**Pilote proposé** — Développement

## P06 · Face inactive atteignable ou rotation imposée



**Cas** — UC12, UC23

**Objet** — Interaction accessible

**Défaillance** — Face inactive atteignable ou rotation imposée

**Effet** — Navigation au clavier difficile

**Cause** — Mauvaise gestion du focus et de la préférence de mouvement

**Contrôle actuel** — inert, touches et écoute de matchMedia

**G** — 3

**O** — 2

**D** — 3

**C** — 18

**Priorité** — B

**Action proposée** — Tester flèches, Échap, restitution du focus et mouvement réduit

**Test** — T07

**Pilote proposé** — Développement

## P07 · Nom accentué, trace longue ou nouvelle page mal rendue



**Cas** — UC13

**Objet** — Export PDF

**Défaillance** — Nom accentué, trace longue ou nouvelle page mal rendue

**Effet** — Carnet inutilisable malgré le téléchargement

**Cause** — Composition manuelle et positions fixes

**Contrôle actuel** — Limite du prénom et génération locale

**G** — 3

**O** — 3

**D** — 3

**C** — 27

**Priorité** — B

**Action proposée** — Extraire le contenu du PDF et contrôler le rendu des six pages avec historique long

**Test** — T08

**Pilote proposé** — Développement

## P08 · Un pourcentage reste calculé sur 50 après un changement de population



**Cas** — UC19, UC20

**Objet** — Moteur et tableau de bord

**Défaillance** — Un pourcentage reste calculé sur 50 après un changement de population

**Effet** — Décision mal comprise

**Cause** — Multiplication par deux et référence recopiée

**Contrôle actuel** — Moteur isolé, contrôles incomplets sur les libellés

**G** — 3

**O** — 2

**D** — 3

**C** — 18

**Priorité** — B

**Action proposée** — Calculer les taux avec la population du scénario et tester le dénominateur

**Test** — T12

**Pilote proposé** — Développement

## P09 · Lien GitHub local qui ouvre la production



**Cas** — UC01, UC22

**Objet** — Navigation depuis le carnet

**Défaillance** — Lien GitHub local qui ouvre la production

**Effet** — La fiche consultée dans le nouvel onglet peut différer de la version locale

**Cause** — Adresse absolue de production dans WorkshopBook

**Contrôle actuel** — Lien observé dans le code

**G** — 2

**O** — 3

**D** — 2

**C** — 12

**Priorité** — C

**Action proposée** — Valider l’intention. Utiliser une route interne si la consultation doit rester locale

**Test** — T01

**Pilote proposé** — Développement

## P10 · Une page réimplémente la commande ou son style



**Cas** — UC23, UC24

**Objet** — Composants communs

**Défaillance** — Une page réimplémente la commande ou son style

**Effet** — Décalage des boutons entre pages

**Cause** — Contournement du composant partagé et cascade CSS

**Contrôle actuel** — Socle commun, contrôles visuels antérieurs

**G** — 3

**O** — 2

**D** — 3

**C** — 18

**Priorité** — B

**Action proposée** — Tester les sept pages et les deux thèmes à largeur réduite

**Test** — T14

**Pilote proposé** — Développement

## P11 · Une commande lit un service non initialisé



**Cas** — UC16, UC19

**Objet** — État de session et orchestration

**Défaillance** — Une commande lit un service non initialisé

**Effet** — Écran interrompu en cours de mission

**Cause** — Assemblage mutable et dépendance implicite à l’ordre

**Contrôle actuel** — Scénario nominal parcouru manuellement

**G** — 3

**O** — 2

**D** — 4

**C** — 24

**Priorité** — B

**Action proposée** — Injecter des dépendances explicites et tester montage, démontage, reprise et second montage

**Test** — T10

**Pilote proposé** — Développement