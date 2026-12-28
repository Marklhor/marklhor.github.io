export const closing = [
    ["verdict", "La production vous demande un engagement pour ce soir. Que proposez-vous ?", [
            "Relancer une petite série sous contrôle manuel et faire régulariser les signatures demain.",
            "Préparer le dossier ce soir, réserver le créneau de reprise et garder le lot isolé jusqu’aux deux signatures.",
            "Obtenir le visa des opérateurs et remplacer provisoirement celui de la qualité par le procès-verbal du fournisseur."
        ], 1,
        "Le délai justifie de préparer la reprise dès maintenant. Il ne vous autorise pas à remplacer une signature ni à déroger à la procédure."
    ],
    ["evidence", "Quelle pièce du dossier démontre que le défaut lors de la création du fichier est corrigé ?", [
            "Le relevé des huit verdicts du poste, avec les mesures affichées avant export.",
            "Le contrôle de la base après redémarrage, accompagné du numéro de version.",
            "Pour chacune des huit pièces, la mesure d’origine et celle du fichier rouvert, avec le numéro de la version testée."
        ], 2,
        "La valeur change au moment de créer le fichier. Rouvrez ce fichier et comparez chacun des trois chiffres après la virgule avec la mesure d’origine."
    ],
    ["prevention", "Quelle condition inscrivez-vous dans la procédure des prochaines livraisons ?", [
            "Rejouer les huit cas après chaque modification, bloquer au premier écart et envoyer les mesures et les résultats au responsable qualité.",
            "Vérifier les huit verdicts à chaque livraison et réserver la réimportation à la revue mensuelle.",
            "Vérifier un export au centre de la tolérance à chaque livraison et analyser les autres cas sur alerte."
        ], 0,
        "Un contrôle mensuel intervient trop tard. Un cas central peut rester exact malgré un arrondi. Le contrôle de livraison doit vérifier les traces aux limites."
    ]
];
