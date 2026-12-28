import {
    TECHNICIAN,
    EXPENSE_LIMIT,
    affectedClient,
    costOfDelay,
    breakEvenPercent,
    lastCheck
} from "./audit-policy";
import {
    decisionHistory,
    planOutcome
} from "./rules";
import {
    interpretRoutes
} from "./quality";
export const qualityFields = {
    period: ["Quelle période examinerez-vous ?", {
            latest: "La dernière semaine",
            full: "Depuis le lendemain de la correction à J+7 jusqu’à J+30",
            early: "Les sept premiers jours après la correction"
        },
        "Une semaine peut masquer une dérive survenue avant ou après. Couvrez toute la période depuis la correction."
    ],
    metric: ["Que comparez-vous pour chaque pièce ?", {
            status: "Le verdict affiché et le verdict attendu",
            raw: "La mesure de départ et celle du fichier rouvert",
            volume: "Le nombre de pièces produites et le nombre de fiches"
        },
        "Un voyant peut rester vert alors que la mesure a changé. Retrouvez le nombre enregistré pour la même pièce."
    ],
    threshold: ["Quand relancez-vous l’enquête ?", {
        percent: "Au-delà de 1 % des fiches",
        second: "À partir de deux différences",
        none: "Dès la première différence"
    }, "Le client doit pouvoir retrouver chaque mesure exacte. Une seule différence suffit."],
    risk: ["Quel retard votre choix peut-il provoquer ?", {
        client2: "La livraison du second client risque de prendre deux heures de retard.",
        both: "Les deux clients perdront chacun une heure.",
        client1: "Les essais du premier client commenceront deux heures plus tard."
    }, "Votre équipe ne peut effectuer qu’une tâche de deux heures. Laquelle reste en attente ?"],
    promise: ["Quel engagement prenez-vous à la suite de cet arbitrage ?", {
        client1: "J’annonce le report des essais au premier client et je confirme le créneau à 8 h 30.",
        client2: "Je négocie avec le second client un décalage de livraison de deux heures.",
        wait: "Je confirme les deux horaires et je préviens les clients en cas de retard."
    }, "Prévenez le client qui subit le décalage, puis convenez avec lui d’un nouvel horaire."],
    update: ["Au vu de ces douze fiches, quel avis proposez-vous avant de le vérifier ?", {
            release: "Je l’installe si les verdicts de conformité sont inchangés.",
            approve: "Les valeurs sont fidèles. Je demande l’accord du responsable avant toute installation.",
            hold: "Je suspends l’installation et j’envoie les écarts au fournisseur."
        },
        "Comparez les nombres chiffre par chiffre. Une pièce hors limites peut être correctement enregistrée."
    ]
};
export const returnCopy = {
    suspended: "J+52 · Installation suspendue",
    title: "J+52 · Le fournisseur annonce une correction. Que montrent vos essais ?",
    final: "J+59 · Une nouvelle version est prête. Pouvez-vous la présenter aux signataires ?",
    intro: "Rejouez les douze essais sur le poste isolé. Le premier tableau compare les mesures de départ aux valeurs du fichier. Le second reprend D3 et D4 par deux voies. Les limites de 19,800 et 20,200 mm sont incluses.",
    run: "Lancer les contrôles",
    question: "Quelles fiches concernent des pièces hors limites ? Utilisez les mesures de départ et séparez les références par des espaces.",
    hint: "Comparez les mesures de départ aux deux limites. Si une même mesure apparaît deux fois, indiquez les deux références.",
    changes: "Quelles fiches ont perdu leur valeur exacte lors de la transmission ? Vérifiez les deux tableaux. Écrivez les références ou « aucune ».",
    changeHint: "Comparez chaque valeur à celle de départ, au millième près. Une pièce hors limites peut être correctement enregistrée.",
    success: "Les douze fiches et les deux comparaisons sont fidèles. Les pièces hors limites restent bloquées. J’envoie les résultats aux deux responsables pour signature.",
    repeat: "Relancer les contrôles",
    failed: "Il manque une preuve ou les deux tableaux se contredisent. Relancez les contrôles.",
    verify: "Défendre ma décision",
    next: "Vérifier la prochaine livraison",
    partial: "Le fichier modifie encore D3. Vous avez demandé au fournisseur de corriger l’import et de rejouer tous les essais.",
    regression: "R4 était fidèle à J+45. La correction introduit un nouvel écart. Vous avez bloqué la mise à jour et demandé une nouvelle version."
};
qualityFields.returnDecision = ["Que demandez-vous maintenant ?", {
        install: "J’installe la version puisque les pièces hors limites ont été identifiées.",
        hold: "Je bloque la mise à jour et j’envoie au fournisseur les valeurs qui ont changé.",
        sign: "Je garde les pièces hors limites à part et je soumets les résultats aux deux signataires."
    },
    "Séparez deux questions. Les pièces sont-elles acceptables ? Le logiciel conserve-t-il toutes les valeurs ? L’installation exige deux signatures."
];
qualityFields.finalDecision = qualityFields.returnDecision;
export const qualityCopy = {
    monitor: "Le fournisseur affirme que tout fonctionne depuis sa correction à J+7. Nous sommes à J+30. Comment allez-vous vérifier que le fichier conserve chaque mesure à l’identique ?",
    defence: "Complétez votre avis. Reliez la décision et la preuve choisies plus haut au risque de retard et à votre engagement envers le client.",
    changed: "Vous avez repéré la perte de précision et défini les conditions de reprise. La version en service reste en place. Le fournisseur doit corriger la mise à jour et rejouer les contrôles avant toute installation.",
    faithful: "Les douze mesures sont fidèles, y compris celles des pièces hors limites. Transmettez les résultats pour autorisation. Gardez cet essai pour la prochaine mise à jour.",
    forecast: "Indiquez autant de numéros différents que de pièces prévues, séparés par des espaces. Utilisez les numéros du tableau. Pour zéro pièce, laissez le champ vide."
};
Object.assign(qualityFields, {
    trade: ["Pourquoi retenir cette solution ?", {
            cheap: "J’accepte le risque de rappeler le technicien pour réduire la pénalité immédiate.",
            protect: "Je sécurise la présence du technicien et je fais approuver le surcoût pour éviter une nouvelle intervention.",
            split: "Je promets les deux horaires en répartissant les deux heures."
        },
        "Comparez les deux coûts. Si vous retenez le plus élevé, précisez quel engagement vous protégez et qui approuvera le surcoût."
    ],
    reasoning: ["Qu’est-ce qui explique le résultat de votre programme pour cette pièce ?", {
            outside: "Le programme a retenu une mesure hors des limites.",
            conflict: "Les valeurs lues diffèrent et ma règle suspend la décision.",
            accepted: "Le programme a retenu une mesure dans les limites et autorise la sortie."
        },
        "Suivez cette pièce dans la colonne de l’ordre reçu. Regardez si la décision est suspendue ou si une mesure a été retenue."
    ],
    nextAction: ["Qu’envoyez-vous au fournisseur ?", {
            partial: "Les verdicts et le nombre total de pièces refusées.",
            evidence: "La version testée, les numéros concernés, les valeurs avant et après export et une demande de correction.",
            release: "Un accord provisoire en attendant une correction."
        },
        "Le fournisseur doit pouvoir reproduire la perte. Donnez-lui la version et les deux mesures pour chaque fiche concernée."
    ],
    repeat: ["Quand rouvrirez-vous le dossier pour autoriser l’installation ?", {
            new: "Dès que le fournisseur déclare avoir résolu le problème.",
            replay: "Après avoir rejoué les deux séries sur la version corrigée, vérifié chaque mesure et obtenu les visas de la qualité et des opérateurs.",
            failed: "Après avoir rejoué uniquement les fiches qui avaient changé."
        },
        "Une correction peut modifier des cas auparavant justes. Rejouez aussi les références et gardez les preuves pour les deux signataires."
    ]
});
export const feedbackText = {
    average: "Ajoutez au coût direct le coût d’une nouvelle intervention multiplié par sa probabilité. Si le technicien garde son créneau, il n’y a aucun supplément.",
    files45: "Comparez les colonnes sur une même ligne, y compris les millièmes. Relevez les identifiants des deux séries. Une mesure hors tolérance peut être recopiée fidèlement.",
    hold: "Les écarts sont bien identifiés. Autoriser cette version ferait perdre des mesures au client. Gardez la version en service et signalez les différences.",
    approve: "Toutes les valeurs sont fidèles. Une pièce refusée ne rend pas le fichier incorrect. Transmettez les contrôles pour autorisation avant toute installation.",
    cost: "Déduisez du retard la marge du client concerné, puis multipliez la durée facturable par le tarif horaire. Une demi-heure coûte la moitié du tarif.",
    missing: "Complétez les champs avant de vérifier ce choix.",
    observe: "Vous avez trouvé la cause. Vous pouvez maintenant modifier votre règle ou poursuivre l’enquête."
};
export const revisionCopy = {
    alternative: "Comparez les deux reports. Seul le report des essais risque de nécessiter une nouvelle intervention. Déduisez la marge de chaque client avant de chiffrer le retard.",
    changedRisk: "Le technicien rappelle avant que vous confirmiez les horaires. La probabilité qu’il faille le faire revenir si vous décalez les essais passe de " +
        TECHNICIAN.missProbability * 100 + " % à " + TECHNICIAN.revisedProbability * 100 +
        " %. Son intervention coûte toujours " + TECHNICIAN.extraCost +
        " €. Les clients acceptent encore les deux plannings.",
    revised: "Seule la probabilité change. Multipliez le coût de la nouvelle intervention par cette probabilité puis ajoutez la pénalité directe du report des essais.",
    missing: "Il manque des contrôles ou une donnée ne correspond pas au protocole. Relancez la campagne complète avant de décider.",
    pairing: "Les pièces D3 et D4 ont des valeurs inédites et proviennent d’un fichier. Quelle expérience permet de savoir si le mode de transmission change les mesures ?",
    retry: "Relancez les douze contrôles",
    glossary: "La répétabilité consiste à refaire la même mesure dans les mêmes conditions. Une régression apparaît quand une fonction qui marchait avant la mise à jour ne donne plus le résultat attendu."
};
export const riskTask = {
    question: "À quelle probabilité de rappel les deux reports coûtent-ils autant en moyenne ? Donnez le pourcentage entier, sans le signe %.",
    hint: "Calculez l’écart entre les deux pénalités directes. Quelle part du prix d’une intervention représente cet écart ? Exprimez cette part en pourcentage."
};
export const expenseCopy = {
    question: "Si vous reportez les essais et que le technicien doit revenir, combien paierez-vous au total, en euros ?",
    hint: "Additionnez la pénalité après déduction de la marge et le prix complet de la seconde intervention."
};
Object.assign(qualityFields, {
    budgetPlan: ["Revenons au risque initial de 20 %. Votre responsable fixe un plafond de " + EXPENSE_LIMIT +
        " €, même dans le pire des cas. Quel choix pouvez-vous lui garantir ?", {
            client1: "Je reporte les essais.",
            client2: "Je reporte la seconde livraison.",
            both: "Les deux reports respectent le plafond."
        },
        "Vérifiez la dépense maximale pour chaque report. Une faible probabilité ne réduit pas la facture si le technicien revient."
    ],
    tiePlan: [
        "Supposons que le risque atteigne exactement le seuil que vous venez de calculer. Quel report proposeriez-vous ?",
        {
            client1: "Je décale les essais.",
            client2: "Je décale la seconde livraison."
        }, "Au seuil, les deux coûts moyens sont égaux. Vous pouvez défendre les deux options."
    ],
    tieReason: ["Quel argument défendez-vous alors auprès du responsable ?", {
            delivery: "Je préserve la livraison et j’accepte le risque de payer une seconde intervention.",
            ceiling: "Je maintiens les essais pour éviter le coût d’un second déplacement.",
            neutral: "Les deux options exposent l’entreprise à la même dépense maximale."
        },
        "Le coût moyen est identique. Pensez à ce que vous protégez et à la facture maximale si le technicien doit revenir."
    ],
    revisionPlan: [
        "Le responsable vous demande de minimiser le coût moyen. Quel planning confirmez-vous aux deux clients ?",
        {
            client1: "Je décale les essais. Je réserve l’équipe pour la seconde livraison.",
            client2: "Je garde le technicien sur son créneau et je décale la seconde livraison. Je préviens le second client.",
            split: "Je partage les deux heures et je maintiens les deux engagements."
        },
        "Comparez les deux coûts moyens actualisés. Le tarif du retard de la seconde livraison reste inchangé."
    ],
    method: ["Quelle vérification lancez-vous ?", {
            extra: "Importer deux autres mesures depuis un second fichier.",
            paired: "Transmettre les valeurs de D3 et D4 par l’instrument, puis importer ces mêmes valeurs.",
            baseline: "Rejouer les huit références sur l’instrument après son redémarrage."
        },
        "Faites varier une seule chose. Si les nombres et leur provenance changent en même temps, comment savoir ce qui explique la différence ?"
    ],
    routes: ["Quelle conclusion pouvez-vous défendre sur ces deux mesures ?", {
            import: "Seul le passage par le fichier modifie les deux valeurs testées.",
            both: "Les mesures changent dans les deux cas, par l’instrument et par le fichier. Je vérifie ce que les deux traitements ont en commun.",
            instrument: "Seul l’envoi direct par l’instrument modifie les valeurs.",
            neither: "Chaque chemin restitue les deux valeurs exactes. Il reste à obtenir les signatures."
        },
        "Comparez chaque résultat à sa valeur de départ. Deux résultats identiques peuvent tous les deux être faux."
    ]
});
export function riskConclusion(game) {
    const {
        committee,
        confirmed
    } = decisionHistory(game);
    const action = affectedClient(committee.plan) === affectedClient(confirmed.plan) ? "Je maintiens mon choix" :
        "Je modifie mon choix";
    const {
        estimates,
        probability,
        plan
    } = confirmed;
    return action + " après le rappel du technicien. À " + probability * 100 +
        " %, reporter les essais coûte en moyenne " + estimates.client1.average + " €, contre " + estimates.client2
        .average + " € pour la livraison. " + planOutcome(plan);
}
export function thresholdExplanation(game) {
    const base = costOfDelay("client1"),
        other = costOfDelay("client2");
    const difference = other - base;
    const threshold = breakEvenPercent();
    return "Le report des essais économise " + difference + " € de pénalités (" + other + " − " + base +
        "). Une nouvelle intervention coûte " + TECHNICIAN.extraCost +
        " €. Les deux options coûtent autant en moyenne quand le risque atteint " + threshold + " % (" + difference +
        " ÷ " + TECHNICIAN.extraCost +
        " × 100). En dessous, décaler les essais coûte moins cher en moyenne. Au-dessus, décaler la livraison devient préférable. À égalité, voici mon choix. " +
        lastCheck(game, "tiePlan").chosen + " " + lastCheck(game, "tieReason").chosen;
}
export const adaptationText = {
    revised: "Vous avez changé de planning après avoir recalculé les coûts avec la nouvelle probabilité.",
    discussion: "Vous avez revu votre proposition avec le comité, puis confirmé votre choix après le rappel.",
    confirmed: "Vous avez recalculé les deux options et confirmé que votre planning restait pertinent."
};
export function routeConclusion(game) {
    return qualityFields.routes[1][interpretRoutes(game.pairs)];
}
export const summaryCopy = {
    metrics: "Une difficulté correspond à une question distincte. Si vous vous trompez deux fois sur la même question, cela fait une difficulté et deux erreurs. Une nouvelle tentative correspond à une validation personnelle qui reprend une ou plusieurs erreurs. Les explorations après validation restent hors score.",
    print: "Le carnet se lit hors ligne. Pour en faire un PDF, ouvrez-le et choisissez Imprimer, puis Enregistrer au format PDF."
};
