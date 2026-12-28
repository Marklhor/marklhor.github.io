export const cyclesCopy = {
    "allerA": "Aller à "
};
export const documentsCopy = {
    "productionLundi": "Production, lundi.",
    "aLaLigne06MonInstrument": " « À la ligne 06, mon instrument affiche 20,201. Le voyant dit OK et l’historique indique 20,20. Que dois-je croire ? »",
    "fournisseur": "Fournisseur.",
    "nousAvonsAppliqueLOffrePouvons": " « Nous avons appliqué l’offre. Pouvons-nous livrer ce vendredi ? »",
    "direction": "Direction.",
    "ilReste12000Et10": " « Il reste 12 000 € et 10 jours pour les corrections et les preuves sur banc. Le contrôle sur site et le tri du lot relèvent d’un budget distinct. »",
    "uneSeuleEquipeTachesSuccessivesVous": "Une seule équipe, tâches successives. Vous pouvez changer de devis jusqu’à votre décision finale. Les essais pour comprendre la panne sont gratuits. Le délai de production reste un objectif, jamais une autorisation de livrer.",
    "controleIdEntierClePrimaireMesure": "CONTROLE\n  id        entier, clé primaire\n  mesure    DECIMAL(6,2)\n  voyant    texte\n  date      horodatage",
    "decimal62ConserveAuMaximum": "DECIMAL(6,2) conserve au maximum six chiffres dont deux après la virgule. Ici la base arrondit au centième le plus proche, vers le haut en cas d’égalité.",
    "uniteEtVersionDeLaRegle": "Unité et version de la règle absentes. Changer le format aujourd’hui ne fera pas réapparaître les chiffres perdus hier.",
    "lireValeurUniteSiValeurVide": "lire(valeur, unité)\nsi valeur vide alors valeur = 0\ncontrôle = arrondir(valeur, 1)\nsi 19,8 ≤ contrôle ≤ 20,2\n    voyant = OK\nsinon\n    voyant = NOK\nafficher(contrôle, voyant)\narchiver(valeur, voyant)",
    "aucunControleDeLUniteL": "Aucun contrôle de l’unité. L’arrondi va au dixième le plus proche. À mi-chemin, on retient la valeur supérieure. Ainsi 19,750 devient 19,8 et 20,250 devient 20,3.",
    "laSimulationTravailleEnMilliemesEntiers": "La simulation travaille en millièmes entiers pour reproduire exactement cette règle.",
    "valeursEnMmComparezLaMesure": "Valeurs en mm. Comparez la mesure brute au voyant du poste livré. Les archives sont relues après le calcul.",
    "surLesDixPiecesTesteesChez": "Sur les dix pièces testées chez le fournisseur, le voyant a toujours donné le résultat attendu.",
    "conclusionProposeeParLeFournisseur10": "Conclusion proposée par le fournisseur « 10/10. Bon pour réception ». Signature du client en attente.",
    "capteurSaisieCalculVoyantOkNok": "Capteur → saisie → calcul → voyant OK / NOK → journal de contrôle",
    "laSaisieRecoitUnNombreEt": "La saisie reçoit un nombre et une unité. La machine décide avant d’enregistrer la mesure. L’écran de l’opérateur affiche le résultat immédiat. Le service qualité consulte ensuite la base.",
    "lesPiecesSuspectesRestentAPart": "Les pièces suspectes restent à part. Vos essais se déroulent sur une copie de la machine. Même réussis, ils ne suffisent pas pour autoriser une livraison.",
    "pourFaciliterLaLectureNousAfficherons": "« Pour faciliter la lecture, nous afficherons un chiffre après la virgule. La valeur de contrôle sera identique à la valeur affichée. »",
    "leCapteurExporteTroisDecimalesLe": "Le capteur exporte trois décimales. Le fournisseur propose dix essais. Sa proposition ne précise ni les cas limites ni la fidélité des données archivées.",
    "lOffreNeModifiePasLes": "L’offre ne modifie pas les critères signés du document 02. Personne n’a précisé ce que « résultat lisible » voulait dire au moment de concevoir la machine.",
    "e1Diametre": "E1 · Diamètre.",
    "laBagueDoitMesurerEntre19": " La bague doit mesurer entre 19,800 et 20,200 mm, limites comprises. Pour les essais, la machine doit accepter toutes les bonnes pièces et refuser toutes les autres.",
    "e2Lecture": "E2 · Lecture.",
    "presenterUnResultatLisibleLOperateur": " Présenter un résultat lisible. L’opérateur doit retrouver la mesure d’origine, son unité et le motif à l’écran et dans le journal.",
    "e3Entree": "E3 · Entrée.",
    "nAccepterQueDesMesuresRenseignees": " N’accepter que des mesures renseignées en mm. Les valeurs sont positives et ont au plus trois décimales.",
    "e4Reception": "E4 · Réception.",
    "leClientEtLeFournisseurDoivent": " Le client et le fournisseur doivent retrouver les mesures exactes, tester ensemble la machine sur place et trier les pièces suspectes avant de signer. Si tous les essais sur le banc de test ont réussi, on peut faire un essai à part, sans envoyer de pièces au client.",
    "jeDoisSavoirSiLaPiece": "« Je dois savoir si la pièce peut partir. Si elle est refusée, je dois pouvoir retrouver la valeur exacte et expliquer pourquoi. »",
    "laMachineMesureLeDiametreDe": "La machine mesure le diamètre de chaque bague. Dans cet exercice, vous pouvez vous fier au chiffre donné par l’instrument. C’est la « mesure brute », avant tout arrondi.",
    "ok": "OK",
    "autoriseLaSortie": " autorise la sortie. ",
    "nok": "NOK",
    "bloqueLaPieceSiLaMesure": " bloque la pièce. Si la mesure manque ou si l’unité est incorrecte, la machine doit s’arrêter sans annoncer OK ou NOK."
};
export const explanationsCopy = {
    "quelquesMotsPourCommencer": "Quelques mots pour commencer",
    "uneBagueEstUnePieceEn": "Une bague est une pièce en forme d’anneau. Son diamètre doit être compris entre 19,800 et 20,200 mm, limites comprises. Un millième de millimètre suffit ici à changer la décision.",
    "trace": "Trace",
    "laValeurEnregistreePourUnePiece": " · La valeur enregistrée pour une pièce. Si vous fermez la fiche et la rouvrez, vous devez retrouver exactement la même mesure.",
    "api": "API",
    "lePointDePassageEntreL": " · Le point de passage entre l’écran et le serveur, l’ordinateur qui traite les demandes. Le journal regroupe les contrôles enregistrés.",
    "amdec": "AMDEC",
    "uneMethodePourPrevoirLesPannes": " · Une méthode pour prévoir les pannes, leurs conséquences et les moyens de les détecter. La criticité est la note qui aide à traiter les risques dans le bon ordre.",
    "pvEtVisas": "PV et visas",
    "leProcesVerbalResumeLesEssais": " · Le procès-verbal résume les essais réalisés ensemble. Les visas sont les signatures qui autorisent la reprise.",
    "testDeNonRegression": "Test de non-régression",
    "unEssaiQueLOnRefait": " · Un essai que l’on refait après une modification pour vérifier que ce qui fonctionnait fonctionne toujours.",
    "ceQueVousAvezFait": "Ce que vous avez fait",
    "pourquoiAvoirChoisi19799Et": "Pourquoi avoir choisi 19,799 et 20,201 mm ?"
};
export const sessionCopy = {
    "uneMissionQuatreBoucliers": "Une mission, quatre boucliers",
    "preparerRealiserVerifierAjusterLesHuit": "Préparer, réaliser, vérifier, ajuster. Les huit étapes suivent ce cycle. Vous pouvez revenir sur une décision. La modifier rouvre les étapes suivantes. Vos tests personnalisés restent disponibles.",
    "ouvrezLesNeufPiecesAGauche": "Ouvrez les neuf pièces à gauche ou via Dossier sur mobile. Les cases rondes indiquent une réponse unique, les carrés permettent plusieurs réponses. Les corrections reprennent les numéros des questions. Une aide pédagogique explique et corrige la réponse. Après une aide technique, vous devez vérifier votre méthode sur un nouvel exemple ou refaire un essai sur le banc. À J+7, suivez la mesure depuis l’interface jusqu’à la base. Les exercices marqués V vous permettent de vérifier votre méthode sur un autre exemple. Ils restent séparés des ",
    "questionsPrincipalesAPartirDeJ": " questions principales. À partir de J+7, cliquez sur les phases du cycle pour retrouver vos actions. Les étapes suivantes apparaissent au fil de vos réponses. À J+37, défendez votre décision et chiffrez le retard. À J+45, rejouez les huit références et comparez quatre nouvelles mesures avant de statuer sur la mise à jour. Les questions critiques exigent votre décision ou une preuve. Les choix modifiés restent à vérifier jusqu’à la prochaine validation.",
    "lesCoutsEtLesDureesSont": "Les coûts et les durées sont fictifs. L’enveloppe concerne les corrections et les essais sur banc. Le tri, le pilote et le suivi après réception sont hors enveloppe. Les devis sont réversibles. Une réunion différée consomme 200 € de coordination. Si la machine décide sur place, elle fonctionne sans réseau. Si elle consulte un serveur, elle attend sa réponse avant de libérer la pièce.",
    "lesIndicateursHumainsSontDesPoints": "Les indicateurs humains sont des points de jeu. Ils évoluent avec les échanges, la lisibilité, le traitement des erreurs, la réception et le suivi. Ils n’ont pas valeur de mesure réelle.",
    "lesEssaisExploratoiresEtUnBlocage": "Les essais exploratoires et un blocage correctement justifié à J+37 ne coûtent aucun point. Le carnet conserve les décisions et les corrections. Un nouvel essai après validation est enregistré à part. Pour devenir Maître du PDCA, expliquez la différence entre les mesures avant et après correction sur le banc, démontrez la cause et sa correction, vérifiez l’export, puis contrôlez la version suivante à J+45. Terminez la mission pour devenir Gardien des écarts. Pour obtenir Autonomie, classez correctement les trois pièces de l’enquête indépendante sans appliquer de réponse automatique pendant la mission. Vous pouvez vous corriger vous-même. Une erreur sur un contrôle évalué reste comptée au premier passage. Vous pouvez aussi gagner Progression en corrigeant une erreur vous-même. Vous pouvez couper le son ou réécouter la voix grave du Gardien lors de la victoire. La partie reste dans cet onglet et un rechargement la réinitialise."
};
export const qualityUiCopy = {
    "choisir": "Choisir",
    "votreArgumentation": "Votre argumentation"
};
export const reviewCopy = {
    "missionAccomplie": "MISSION ACCOMPLIE"
};
export const workshopCopy = {
    "decisionDeReception": "Décision de réception",
    "votreRegleActuelle": "Votre règle actuelle",
    "essayezLesDeuxLimites": "Essayez les deux limites",
    "pourChaqueBorneTestezLaValeur": "Pour chaque borne, testez la valeur exacte et un millième de chaque côté. Prévoyez le verdict avant le lancement. Ajoutez autant de cas distincts que nécessaire.",
    "ok": "OK",
    "nok": "NOK",
    "quellesPreuvesJoindreAuProcesVerbal": "Quelles preuves joindre au procès-verbal ?",
    "verifiezLesTroisPremieresExigencesDu": "Vérifiez les trois premières exigences du contrat et la panne possible avec votre solution. Vous pouvez regrouper certains essais. Chaque campagne couvre les preuves indiquées. Un doublon est facturé.",
    "retirer": "Retirer",
    "projectionAvecQuatreEssaisSepares": "Projection avec quatre essais séparés",
    "vosEssaisAuxLimitesSontInclus": "Vos essais aux limites sont inclus dans le prix. Les tâches se font l’une après l’autre. En regroupant des essais, vous pouvez gagner du temps.",
    "modifiezLaRegleExecutee": "Modifiez la règle exécutée",
    "iciXDesigneLeDiametreEn": "Ici, x désigne le diamètre en millimètres. Le signe ≤ signifie « inférieur ou égal ». Chaque choix change le calcul de la machine virtuelle.",
    "pourComparerLesRisquesOnUtilise": "Pour comparer les risques, on utilise une méthode appelée AMDEC. Pour chaque problème, estimez ses conséquences, sa fréquence et la difficulté à le repérer. Chaque note va de ",
    "plusUnDefautEstDifficileA": ". Plus un défaut est difficile à repérer, plus sa note D est élevée. Le produit des trois notes s’appelle la criticité.",
    "lePosteControleDesBaguesDes": "Le poste contrôle des bagues, des pièces en forme d’anneau. Le voyant vert autorise leur sortie. Vous devez vérifier si on peut lui faire confiance. Ouvrez chaque échange, puis comparez les propos aux pièces 02, 05 et 06.",
    "classezLesTroisAffirmations": "Classez les trois affirmations"
};
export const checkpointUiCopy = {
    "pourquoiCetEcartPour": "Pourquoi cet écart pour ",
    "mesuresRecuesEnMm": "Mesures reçues en mm · ",
    "votrePrevisionEtLaDecisionDu": ". Votre prévision et la décision du programme diffèrent. Expliquez cette observation avant de changer une règle.",
    "lePrixDuRetard": "Le prix du retard",
    "leClientToucheAttendra": "Le client touché attendra ",
    "heuresDePlusSeuleLaDuree": " heures de plus. Seule la durée au-delà de sa marge est facturée, au prorata du temps écoulé. "
};
export const committeeCopy = {
    "ceQueVousAviezAnnonceAux": "Ce que vous aviez annoncé aux clients",
    "votreJustification": "Votre justification · ",
    "temps2DefendezVotreAvis": "TEMPS 2 · DÉFENDEZ VOTRE AVIS",
    "vousPouvezConserverOuModifierVos": "Vous pouvez conserver ou modifier vos choix. Le carnet gardera les deux versions.",
    "organiserLaSoiree": "ORGANISER LA SOIRÉE",
    "commentLimiterLeRetard": "Comment limiter le retard ?",
    "ilVousResteQuatreHeuresDe": "Il vous reste quatre heures de travail cumulées avant demain matin. Les deux clients attendent votre appel ce soir. Préparez les signatures, informez-les et choisissez une action utile à la production. Le lot reste isolé."
};
export const hearingCopy = {
    "derniereEpreuveLaConnexionRevient": "DERNIÈRE ÉPREUVE · LA CONNEXION REVIENT",
    "peutOnFaireConfianceAuFichier": "Peut-on faire confiance au fichier reçu ?",
    "surUneAutreLigneChaquePiece": "Sur une autre ligne, chaque pièce a un seul numéro de contrôle. Quand la machine ne reçoit pas de confirmation, elle renvoie sa mesure. Le réseau peut aussi inverser les messages. Vous ignorez lequel a été créé en premier.",
    "pourCetExerciceUnePiecePeut": "Pour cet exercice, une pièce peut sortir si sa mesure est certaine et comprise entre ",
    "et": " et ",
    "mmInclusAucunControleNeDoit": " mm inclus. Aucun contrôle ne doit compter deux fois. Il faut pouvoir expliquer chaque décision au client.",
    "entrezChaqueNumeroUneSeuleFois": "Entrez chaque numéro une seule fois par réponse. Séparez les numéros par des espaces ou des virgules. Vous pouvez ajuster votre analyse après les essais.",
    "construisezVotreRegleDeControle": "Construisez votre règle de contrôle",
    "choisissezLesTroisInstructionsDuProgramme": "Choisissez les trois instructions du programme. Chaque changement efface les résultats des deux essais.",
    "simulerDansLOrdreRecu": "Simuler dans l’ordre reçu",
    "inverserEtSimuler": "Inverser et simuler",
    "aVousDeTrancherSansLe": "À vous de trancher, sans le simulateur",
    "unCollegueVousConfieTroisAutres": "Un collègue vous confie trois autres pièces. Pour chacune, il a reçu deux messages. Appliquez le même contrat. Pour obtenir Autonomie, classez correctement les trois pièces, sans avoir appliqué de correction automatique pendant la mission.",
    "unSecondClientAvanceSaLivraison": "UN SECOND CLIENT AVANCE SA LIVRAISON",
    "laProductionVousAppelleSiNous": "La production vous appelle. « Si nous préparons le poste à vide, l’autre série aura deux heures de retard. Si nous avançons cette série, les essais de demain commenceront deux heures plus tard. Qui prévenez-vous ? »",
    "lesDeuxClientsPeuventNegocierLe": "Les deux clients peuvent négocier le délai. Gardez ou modifiez le planning de Q8.7, puis expliquez votre choix.",
    "deuxRisquesADepartager": "DEUX RISQUES À DÉPARTAGER",
    "vousNePouvezLancerQuUne": "Vous ne pouvez lancer qu’une action ce matin. À note égale, le client exige de traiter en priorité le dommage le plus grave. Calculez les deux scores avant de décider."
};
export const historyCopy = {
    "relireLeCorrige": "Relire le corrigé",
    "preuveObligatoire": "Preuve obligatoire",
    "utilisezLaMesure20201Mm": " · Utilisez la mesure 20,201 mm. ",
    "repriseVerifieePourLaConfigurationActuelle": "✓ Reprise vérifiée pour la configuration actuelle.",
    "carnetDeDecisions": "Carnet de décisions",
    "lesPlusRecentesFigurentEnPremier": "Les plus récentes figurent en premier. Les essais restent dans cet onglet jusqu’au redémarrage."
};
export const interfaceCopy = {
    "recommencer": "Recommencer ?",
    "vosEssaisEtVotreBilanSeront": "Vos essais et votre bilan seront effacés.",
    "dernierCorrigeDeCetteEtape": "Dernier corrigé de cette étape"
};
export const investigationCopy = {
    "b17BancDeDiagnostic": "B17 · BANC DE DIAGNOSTIC",
    "ouDisparaitLeMillieme": "Où disparaît le millième ?",
    "lInstrumentLEcranEtLe": "L’instrument, l’écran et le message reçu par le serveur indiquent 20,201 mm. Fiche rouverte, le fichier contient 20,200 mm. Un seul traitement est en cause. Relevez les trois valeurs sur la même pièce."
};
export const presentationCopy = {
    "controlesComplementaires": "Contrôles complémentaires",
    "votreParcours": "Votre parcours · ",
    "questionsPrincipales": " questions principales",
    "votrePointFort": "Votre point fort",
    "pourVotreProchaineMission": "Pour votre prochaine mission",
    "votreAvisAuComite": "Votre avis au comité",
    "j37ComiteDeReception": "J+37 · COMITÉ DE RÉCEPTION",
    "fautIlRedemarrerCeSoir": "Faut-il redémarrer ce soir ?",
    "production": "Production",
    "uneJourneeDePlusAL": " · « Une journée de plus à l’arrêt va décaler nos livraisons. »",
    "fournisseur": "Fournisseur",
    "lesHuitEssaisPassentMonEquipe": " · « Les huit essais passent. Mon équipe peut redémarrer ce soir. »",
    "qualite": "Qualité",
    "jeSeraiDisponibleDemainA8": " · « Je serai disponible demain à 8 h. Personne ne peut relancer la production sans les deux signatures. »",
    "verificationComplementaireHorsScorePrincipal": "VÉRIFICATION COMPLÉMENTAIRE · HORS SCORE PRINCIPAL"
};
export const questionsCopy = {
    "reponsesValidees": " réponses validées",
    "revoir": "Revoir ",
    "votreReponse": "Votre réponse · ",
    "votreReponseConformeALAttendu": "Votre réponse, conforme à l’attendu · ",
    "comprendreLaReponse": "Comprendre la réponse"
};
export const simulationLabCopy = {
    "previsionAvecVotreProgrammeCombienDe": "Prévision · Avec votre programme, combien de numéros distincts seront acceptés dans l’ordre reçu ?",
    "quelsNumerosPrevoyezVousDeLaisser": "Quels numéros prévoyez-vous de laisser sortir ? Séparez-les par des espaces. Pour zéro pièce, laissez ce champ vide.",
    "estimezLeResultatAvantLEssai": "Estimez le résultat avant l’essai. Une erreur de prévision ne coûte aucun point. Modifier une instruction permet de faire un nouvel essai.",
    "votreProgrammeEnClair": "Votre programme en clair"
};
export const simulationCopy = {
    "leGardien": "LE GARDIEN",
    "lEquipeAMisLesPieces": "L’équipe a mis les pièces de côté et les a mesurées à nouveau. Dans le logiciel, on lit 20,201 mm. Dans le fichier envoyé au client, on lit 20,20 mm. Retrouvez les huit mesures exactes, prévoyez un contrôle à chaque mise à jour et demandez les deux signatures avant de reprendre.",
    "bancInteractif": "Banc interactif",
    "suivezLaPieceDuChampDe": "Suivez la pièce du champ de saisie à la relecture. Le transport et la base sont simulés dans cet onglet.",
    "mm": "mm",
    "po": "po",
    "fonctionnementNormal": "Fonctionnement normal",
    "coupureAvantEnvoi": "Coupure avant envoi",
    "reponsePerdueApresEnregistrement": "Réponse perdue après enregistrement",
    "ancienneRegleSurLePoste": "Ancienne règle sur le poste",
    "envoyerLaMesure": "Envoyer la mesure",
    "retablirEtRenvoyer": "Rétablir et renvoyer"
};
export const skillsCopy = {
    "vosCompetencesDansCetteSimulation": "Vos compétences dans cette simulation"
};
export const strategyCopy = {
    "demandeClientAvenantB": "DEMANDE CLIENT · AVENANT B",
    "nousAvonsUneDeuxiemeBagueA": "« Nous avons une deuxième bague à contrôler. »",
    "laReferenceBMesure25000": "La référence B mesure 25,000 ± 0,100 mm. Conservez la référence A et son historique. Bloquez toute référence inconnue. Le client ouvre une enveloppe séparée de ",
    "text2000Et3Jours": "2 000 € et 3 jours",
    "apresLesEssaisDeA": ", après les essais de A.",
    "voiciLaRegleUtiliseePourA": "Voici la règle utilisée pour A. Pas besoin de savoir programmer pour la lire. Elle accepte un diamètre compris entre 19 800 et 20 200 millièmes de millimètre, soit 19,800 à 20,200 mm.",
    "functionAccepterDiametreReturnDiametre19800": "function accepter(diametre) {\n  return diametre >= 19800\n      && diametre <= 20200\n}",
    "negociezAvecLeFournisseur": "Négociez avec le fournisseur",
    "selectionnezUnePropositionVousPouvezChanger": "Sélectionnez une proposition. Vous pouvez changer d’avis avant de signer."
};
export const voiceCopy = {
    "youWin": "You win !"
};
export const controls = {
    back: "‹ Retour", choose: "Choisir…", comparisons: ["≤", "<"],
    measure: "Diamètre en mm", diameter: "Diamètre", prediction: "Verdict attendu",
    percentage: "%", traces: " traces · "
};
