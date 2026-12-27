# Cas d’utilisation · PN01

[Audit et conventions](audit.md) · [Plan de tests](tests.md)

## UC01 · Entrer dans l’atelier



**Objectif** — Entrer dans l’atelier

**Acteur et condition** — Visiteur · site ouvert

**Déroulement** — Depuis le menu, le pied de page ou À propos, ouvrir Ma méthode de travail. Recharger le lien direct.

**Résultat et alternative** — Le titre et les six choix apparaissent. Un retour navigateur ramène au contexte précédent.

**Critère de recette** — La route /ma-methode fonctionne directement et conserve le thème. Vérifier aussi l’arrivée par clavier.

**Contrôle** — T01

## UC02 · Essayer sans perdre son travail



**Objectif** — Essayer sans perdre son travail

**Acteur et condition** — Visiteur · Découverte active

**Déroulement** — Choisir une hypothèse, passer en Défi puis revenir.

**Résultat et alternative** — La sélection de Découverte est conservée. Le Défi attend les observations demandées.

**Critère de recette** — Un choix dans un mode ne déverrouille aucun essai ni badge dans l’autre.

**Contrôle** — T02

## UC03 · Comprendre une cote refusée



**Objectif** — Comprendre une cote refusée

**Acteur et condition** — Visiteur · Contrôle de cote

**Déroulement** — Comparer 20,1 et 20.1 au clavier et à l’import. Tester les deux bornes.

**Résultat et alternative** — Les valeurs dans la tolérance sont acceptées, y compris les bornes. Une entrée mal formée reste refusée.

**Critère de recette** — 19,8 et 20,2 passent. 19,79, 20,21 et 20.0.5 échouent avec la solution retenue.

**Contrôle** — T03

## UC04 · Choisir le plan applicable



**Objectif** — Choisir le plan applicable

**Acteur et condition** — Visiteur · Dossier de fabrication

**Déroulement** — Lire les états B, C et D. Chercher une signature avant de choisir.

**Résultat et alternative** — La version C approuvée prime sur le brouillon D. B est remplacée.

**Critère de recette** — L’absence de plan autorisé ne déclenche pas l’impression du dernier fichier reçu.

**Contrôle** — T03

## UC05 · Prendre un rendez-vous réaliste



**Objectif** — Prendre un rendez-vous réaliste

**Acteur et condition** — Visiteur · Planning de réception

**Déroulement** — Partir de la livraison, écarter les fermetures, retenir deux jours de montage et vérifier les ressources.

**Résultat et alternative** — Le premier calendrier et celui où le lundi ferme donnent des dates différentes.

**Critère de recette** — La mission avec fermeture le lundi aboutit au mercredi après montage. Un jour fermé ne vaut jamais un jour travaillé.

**Contrôle** — T03

## UC06 · Distinguer une relance d’un second achat



**Objectif** — Distinguer une relance d’un second achat

**Acteur et condition** — Visiteur · Demandes en double

**Déroulement** — Envoyer A, simuler une réponse perdue, réessayer A puis créer B.

**Résultat et alternative** — Une relance retrouve le premier dossier. Une intention distincte en ouvre un second.

**Critère de recette** — Trois envois A, A, B produisent deux dossiers avec la bonne règle. Un changement de quantité doit être arbitré.

**Contrôle** — T03

## UC07 · Comparer contrat et usage réel



**Objectif** — Comparer contrat et usage réel

**Acteur et condition** — Visiteur · Client et fournisseur

**Déroulement** — Comparer un cycle de 52 s au plafond de 55 s. Ajouter 8 min de préparation et deux rebuts pour 60 pièces bonnes.

**Résultat et alternative** — La clause de cycle est tenue. Le lot dépasse l’heure de 104 s. Expliquer l’écart et demander un contre-essai.

**Critère de recette** — 62 × 52 + 480 = 3 704 s. Ne pas conclure à une faute contractuelle sur cette seule mesure.

**Contrôle** — T04

## UC08 · Corriger un défaut sur plusieurs écrans



**Objectif** — Corriger un défaut sur plusieurs écrans

**Acteur et condition** — Visiteur · Développement

**Déroulement** — Comparer PC-17 sur Web, mobile et historique. Essayer les deux architectures sur tablette puis rejouer le retrait de PC-42.

**Résultat et alternative** — Une règle commune masque le matériel retiré des nouveaux choix. Les anciens tickets et le brouillon restent lisibles.

**Critère de recette** — La tablette et le serveur appliquent la même décision. Le refus ne crée pas de ticket et PC-31 en panne reste sélectionnable.

**Contrôle** — T05

## UC09 · Boucler un cycle PDCA



**Objectif** — Boucler un cycle PDCA

**Acteur et condition** — Visiteur · situation choisie

**Déroulement** — Observer, proposer une cause, essayer une solution, prédire le résultat, examiner les échecs et ajuster.

**Résultat et alternative** — Une régression est signalée. Le visiteur peut refaire un essai sans effacer le précédent.

**Critère de recette** — Huit succès ne dispensent pas de justifier la cause. Une mauvaise prévision seule ne pénalise pas.

**Contrôle** — T03

## UC10 · Comprendre la correction



**Objectif** — Comprendre la correction

**Acteur et condition** — Visiteur · exercice en cours

**Déroulement** — Consulter le glossaire, les indices, le diagnostic et les explications avant ou après correction.

**Résultat et alternative** — En Défi, seul le diagnostic initial reste accessible avant le premier essai. Après, le corrigé devient disponible.

**Critère de recette** — L’aide utilisée avant le gain est distinguée de la réussite autonome. La fermeture restitue le focus.

**Contrôle** — T02

## UC11 · Obtenir un badge



**Objectif** — Obtenir un badge

**Acteur et condition** — Visiteur · cycle validé

**Déroulement** — Traiter une contrainte nouvelle, rejouer les acquis, choisir le message et l’action de validation.

**Résultat et alternative** — Le badge exige le résultat du neuvième cas et les huit acquis, le bon message et la bonne décision.

**Critère de recette** — Avec une seule condition fausse, aucun badge. Une nouvelle validation ne double pas le crédit.

**Contrôle** — T06

## UC12 · Explorer les compétences



**Objectif** — Explorer les compétences

**Acteur et condition** — Visiteur · au moins un badge

**Déroulement** — Ouvrir le cube, tourner par glissement, boutons ou flèches. Lire la trace et les pistes.

**Résultat et alternative** — Une seule face est accessible à la fois. Une face non acquise renvoie vers l’atelier associé.

**Critère de recette** — Sur chacun des six choix, la fenêtre reste fixe. Le cube reste utilisable avec animations réduites.

**Contrôle** — T07

## UC13 · Emporter son carnet



**Objectif** — Emporter son carnet

**Acteur et condition** — Visiteur · six badges du même mode

**Déroulement** — Ouvrir Mon carnet, saisir ou omettre un prénom puis générer le PDF.

**Résultat et alternative** — Le document est créé localement. Un caractère non supporté donne un message au lieu d’un fichier dégradé.

**Critère de recette** — Vérifier six pages, les accents, les résultats du mode choisi et l’absence du brouillon. Le prénom est permis dans le PDF demandé.

**Contrôle** — T08

## UC14 · Reprendre ou effacer



**Objectif** — Reprendre ou effacer

**Acteur et condition** — Visiteur · choix de mémorisation

**Déroulement** — Activer la mémorisation, recharger, désactiver puis essayer une remise à zéro avec et sans confirmation.

**Résultat et alternative** — Seules les données prévues persistent. En cas de sauvegarde incohérente, proposer une reprise sûre sans faux acquis.

**Critère de recette** — Sans accord, aucune nouvelle sauvegarde. Sans trace, un badge ne doit pas provoquer une erreur de rendu. Ce dernier critère échoue actuellement.

**Contrôle** — T09

## UC15 · Instruire les sept documents



**Objectif** — Instruire les sept documents

**Acteur et condition** — Visiteur · six badges

**Déroulement** — Ouvrir la mission. Examiner Mesures, Plans, Planning, Incidents, Essai, Application et Conditions. Changer de document et revenir.

**Résultat et alternative** — Les décisions restent associées au bon dossier. Une pièce insuffisamment examinée bloque sa réponse.

**Critère de recette** — Les sept conclusions sont requises. Une pièce modifiée doit invalider les résultats dépendants.

**Contrôle** — T10

## UC16 · Décider de la réception



**Objectif** — Décider de la réception

**Acteur et condition** — Visiteur · sept avis motivés

**Déroulement** — Lire les conditions puis choisir une décision et un motif. Rejouer l’autre variante.

**Résultat et alternative** — Le motif et la décision doivent correspondre à la clause simulée, avec réserves possibles ou réception globale uniquement.

**Critère de recette** — Une permutation du motif entre les variantes ne donne pas accès à une validation finale.

**Contrôle** — T10

## UC17 · Construire le plan d’action



**Objectif** — Construire le plan d’action

**Acteur et condition** — Visiteur · décision justifiée

**Déroulement** — Trier les propositions, retirer les fausses pistes, préciser qui fait quoi, pour quand et avec quelle preuve.

**Résultat et alternative** — Les six actions utiles sont configurées. Le visiteur peut corriger une attribution ou une échéance.

**Critère de recette** — Un plan de six choix dont un hors sujet reste refusé. Ne jamais confondre quantité et pertinence.

**Contrôle** — T11

## UC18 · Clôturer et rouvrir une action



**Objectif** — Clôturer et rouvrir une action

**Acteur et condition** — Visiteur · plan établi

**Déroulement** — Accepter les preuves recevables, refuser une preuve insuffisante, faire le contre-essai puis modifier un préalable.

**Résultat et alternative** — Le lot dépend du plan, des mesures et du planning. La recette utilisateur dépend du correctif des relances.

**Critère de recette** — Une preuve retirée rouvre les dépendances et interdit l’accord final. Les actions indépendantes restent valides.

**Contrôle** — T11

## UC19 · Valider avec Amina



**Objectif** — Valider avec Amina

**Acteur et condition** — Visiteur · plan validé

**Déroulement** — Écouter Amina, choisir les critères, simuler des réponses hors ordre, conserver un essai manuel puis retester les trois écrans.

**Résultat et alternative** — Une suite verte ne suffit pas si une observation demeure en échec ou si Amina refuse la confirmation.

**Critère de recette** — Une régression manuelle bloque la suite même sans enregistrement explicite. La recette requiert l’avis et la signature.

**Contrôle** — T12

## UC20 · Mesurer avant de généraliser



**Objectif** — Mesurer avant de généraliser

**Acteur et condition** — Visiteur · prototype accepté

**Déroulement** — Lire le bilan simulé à J+45, analyser les retours, corriger et mesurer à nouveau à J+60 si nécessaire.

**Résultat et alternative** — La généralisation simulée reste bloquée sans accord signé, seuil atteint et mesure cohérente.

**Critère de recette** — 44 sur 50 échoue. 45 sur 50 ne passe que si le calcul concorde. Un score saisi sans preuve ne suffit pas.

**Contrôle** — T12

## UC21 · Consulter le parcours et les preuves



**Objectif** — Consulter le parcours et les preuves

**Acteur et condition** — Visiteur · site ouvert

**Déroulement** — Depuis À propos, ouvrir Mon parcours, utiliser les ancres puis consulter les rapports et recommandations.

**Résultat et alternative** — Le rechargement retrouve la bonne section. Les deux faces d’une recommandation restent associées à la bonne personne.

**Critère de recette** — Contrôler les quatre points et les liens de lecture. Aucune redirection vers le rapport Ntico original.

**Contrôle** — T13

## UC22 · Trouver une réalisation publique



**Objectif** — Trouver une réalisation publique

**Acteur et condition** — Visiteur · page GitHub

**Déroulement** — Combiner domaine, espace, recherche et forks. Effacer les filtres et consulter un rapport.

**Résultat et alternative** — Les fiches masquées ne reviennent pas et les domaines vides disparaissent. Le cas vide est explicite.

**Critère de recette** — Rejouer les filtres après synchronisation sur une copie de données. Vérifier les liens PDF et leur ordre.

**Contrôle** — T13

## UC23 · Naviguer avec les commandes partagées



**Objectif** — Naviguer avec les commandes partagées

**Acteur et condition** — Visiteur · sept routes

**Déroulement** — Changer de thème, ouvrir et refermer le pied de page, naviguer par menu et revenir. Tester retour en haut et pause.

**Résultat et alternative** — Les commandes demeurent accessibles, sans saut de page. Les préférences et la réduction des animations sont respectées.

**Critère de recette** — Sur les routes concernées, descendre à 219 px du bas puis remonter à 301 px. Vérifier la stabilité entre les deux seuils.

**Contrôle** — T14

## UC24 · Consulter le CV et les mentions



**Objectif** — Consulter le CV et les mentions

**Acteur et condition** — Visiteur · navigation disponible

**Déroulement** — Depuis l’accueil, ouvrir le CV puis les mentions légales et les licences.

**Résultat et alternative** — Le titre, les boutons et les textes restent lisibles et accessibles au clavier, en clair et sombre.

**Critère de recette** — Vérifier l’accès aux ressources publiques, l’absence de chevauchement avec les boutons et le retour à l’accueil.

**Contrôle** — T14

## UC25 · Préparer une version vérifiable



**Objectif** — Préparer une version vérifiable

**Acteur et condition** — Mainteneur · demande de changement

**Déroulement** — Relier la demande à un cas, reproduire l’écart, écrire un test en échec, corriger, simplifier et faire relire.

**Résultat et alternative** — La version candidate se construit sur une copie propre. Toute publication reste une décision distincte.

**Critère de recette** — Conserver résultat avant et après, référence de version et décision. Aucun déploiement au titre de cet audit.

**Contrôle** — T15