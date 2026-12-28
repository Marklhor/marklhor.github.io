export const competencies = ["Besoin et exigences", "Analyse des risques", "Conception et reprise",
    "Stratégie d’essais", "Négociation et réception", "Diagnostic et protection du lot", "Suivi qualité",
    "Décision et prévention"
];
export const coaching = [
    ["ratio rateCheck",
        "Comptez les fiches où la valeur a changé. Divisez ce nombre par le total des fiches relues, puis multipliez par 100. Ici, une fiche sur 500 donne 0,2 %."
    ],
    ["close rateCheckMeaning",
        "Le client exige que chaque mesure soit conservée à l’identique. Même si 499 fiches sur 500 sont exactes, cherchez pourquoi la dernière a changé avant de clore le dossier."
    ],
    ["owner",
        "Qui vérifiera les fiches demain ? Désignez une personne, fixez la date du prochain contrôle et précisez dans quel cas elle doit arrêter les livraisons."
    ],
    ["diagnosis diagnosisMeaning",
        "Suivez la même bague depuis l’écran jusqu’au fichier. Cherchez le premier endroit où 20,201 devient 20,200. C’est là qu’il faut commencer à chercher la cause."
    ],
    ["stop",
        "Mettez de côté les pièces contrôlées depuis la mise à jour. Gardez les enregistrements pour retrouver les pièces concernées."
    ],
    ["fix",
        "Après la correction, fermez la fiche puis rouvrez-la. Si vous ne retrouvez plus la mesure d’origine, mesurez de nouveau la pièce."
    ],
    ["verdict release",
        "Préparer la machine et autoriser la fabrication sont deux décisions différentes. Avant de relancer la série, vérifiez que la qualité et les opérateurs ont signé."
    ],
    ["tie",
        "Si deux risques ont le même score, relisez la règle du client et comparez la gravité de leurs conséquences."
    ],
    ["defence", "Expliquez ce que votre équipe aura terminé ce soir et ce qui restera à faire demain."],
    ["duplicateIds conflictIds releasedIds precisionRule repeatRule policy order isolate independent uncertain rejected",
        "Regroupez les mesures par numéro. Rejouez les envois dans l’ordre inverse. Une pièce dont les mesures se contredisent doit rester bloquée."
    ],
    ["prevention",
        "À chaque nouvelle version, refaites les mêmes essais. Si une valeur change, arrêtez la livraison et montrez la différence à la qualité."
    ],
    ["evidence patch count37 traceCheck traceCheckMeaning",
        "Ouvrez le fichier produit par le logiciel, puis chargez-le à nouveau. Comparez les chiffres à ceux de l’instrument, même si le voyant est resté vert."
    ],
    ["score0 score1 score2 residual riskCheck riskCheckMeaning",
        "Multipliez les trois notes du risque. Demandez-vous ensuite ce que la correction change vraiment. Par exemple, un nouveau capteur peut mieux repérer le défaut sans l’empêcher."
    ],
    ["priority control cause effect prevent",
        "Posez trois questions. Pourquoi la panne survient-elle ? Que risque le client ? Comment repérer le défaut avant l’envoi ?"
    ],
    ["rows packs",
        "Essayez les deux valeurs limites, puis une mesure juste en dessous et une juste au-dessus de chacune. Vérifiez ce que la machine accepte et ce qu’elle refuse."
    ],
    ["review refactor",
        "Après la modification, testez la nouvelle pièce et celle que la machine savait déjà contrôler. La première doit fonctionner et la seconde doit encore donner le bon résultat."
    ],
    ["offer counter choice proof",
        "Avant de donner votre accord au fournisseur, faites préciser le prix, le délai et les essais que vous réaliserez ensemble."
    ],
    ["guard lab path",
        "Coupez la connexion juste après l’envoi d’une mesure. Rétablissez-la et renvoyez la même mesure. Dans la liste des contrôles, vérifiez que cette pièce n’apparaît qu’une seule fois."
    ],
    ["lo hi precision left right display input journal",
        "Comparez la mesure donnée par l’instrument à celle que le logiciel a gardée. Un affichage de 20,2 peut cacher une valeur de 20,201, juste au-dessus de la limite."
    ],
    ["talk need type0 type1 type2 q0 q1 q2",
        "Demandez à l’opérateur ce qu’il doit pouvoir faire. Relisez ensuite le contrat et essayez ensemble une pièce qui dépasse la limite de 0,001 mm."
    ]
];
export const COACHING_WEIGHTS = {
    critical: 6,
    tech: 3,
    learn: 1,
    retry: 2,
    help: 2,
    transfer: 3
};
