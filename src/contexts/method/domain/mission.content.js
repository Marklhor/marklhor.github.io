export const missionCopy = {
    equipmentNumbers: ["Choisir…", "P-021", "P-034"],
    fields: ["Intervention", "Diagnostic", "Compte rendu"],
    interviewQuestions: [
        ["Qui intervient ?", "Je suis technicienne. Je passe de l’ordinateur au téléphone ou à la tablette."],
        [
            "Quelle saisie vous gêne ?",
            "Je ressaisis trois fois le même équipement. Une saisie et une confirmation suffiraient.",
        ],
        [
            "Et si vous changez de fiche ?",
            "A correspond à P-021 et B à P-034. Je dois pouvoir changer de dossier sans emporter l’ancien numéro.",
        ],
        [
            "Et après une coupure ?",
            "Une relance doit retrouver mon intervention. Une nouvelle demande doit rester distincte.",
        ],
    ],
    followUpTopics: [
        [
            "Hors connexion",
            "Je perds le réseau en atelier.",
            "Rejouer une coupure et vérifier la reprise sans doublon.",
        ],
        [
            "Recherche",
            "Je perds du temps à retrouver mes fiches.",
            "Mesurer le temps de recherche sur dix dossiers.",
        ],
        [
            "Lisibilité",
            "Je peine à lire les numéros sur tablette.",
            "Tester le zoom à 200 % et la lecture en atelier.",
        ],
        [
            "Messages",
            "Je ne comprends pas les erreurs.",
            "Faire corriger une erreur sans aide par un nouvel arrivant.",
        ],
    ],
    needOptions: [
        ["En tant que", ["responsable de production", "technicienne"]],
        [
            "je souhaite",
            ["sélectionner une fois l’équipement du dossier actif", "masquer le numéro sur la tablette"],
        ],
        [
            "afin de",
            ["réduire le temps de cycle machine", "limiter les ressaisies et les erreurs d’identification"],
        ],
    ],
    acceptanceOptions: [
        "Une saisie et une confirmation",
        "Garder le dernier numéro sur tous les dossiers",
        "A → B et B → A corrects, même si une réponse tarde",
        "Relance A17 unique et nouvelle A18 distincte",
    ],
    pilotMessages: [
        "",
        "Amina intervient sur les machines. Elle veut saisir le numéro une seule fois pour éviter de se tromper. Relisez sa demande avec elle.",
        "La copie de l’ancien numéro contredit le changement de fiche. Gardez les trois contrôles utiles.",
        "La fiche A concerne P-021. Vérifiez les trois rubriques avant de continuer.",
        "Ce défaut ne figure pas dans l’essai sélectionné. Comparez la référence, la version et le nombre d’interventions.",
        "Ce cas figure déjà dans les tests. Changez de situation ou de délai pour essayer autre chose.",
        "Le résultat atteint le seuil. Maintenez les tests et prévoyez un suivi.",
        "La suppression des contrôles exposerait les futurs utilisateurs au même défaut.",
        "Comparez la chronologie et une autre trace du dossier B sur tablette pour étayer votre diagnostic.",
        "Une demande légitime ne doit pas être supprimée. Examinez les numéros et les dossiers créés.",
        "Le taux est supérieur à la cible, mais quatre avis restent à traiter.",
    ],
    restart: "Recommencer les sept documents avec l’autre accord ?",
    form: "FICHE D’INTERVENTION · ",
    expected: "Équipement attendu · ",
};
