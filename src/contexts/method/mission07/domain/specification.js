export const DIAMETER = Object.freeze({
    min: 19800,
    max: 20200,
    scale: 1000
});
export const valid = n => n >= DIAMETER.min && n <= DIAMETER.max;
export const edge = [DIAMETER.min, DIAMETER.max].flatMap(n => [n - 1, n, n + 1]);
export const AGREEMENT = Object.freeze({
    days: 3,
    cost: 2000
});
export const ruleParts = Object.freeze({
    precisionRule: {
        title: "Avant de comparer deux messages, que lit le programme ?",
        options: ["La valeur affichée au centième", "La mesure exacte au millième"],
        correct: 1,
        why: "Deux valeurs distinctes peuvent devenir identiques quand on les arrondit. Le centième masque alors une erreur."
    },
    repeatRule: {
        title: "Si le même numéro revient avec la même valeur, que comptez-vous ?",
        options: ["Un contrôle avec plusieurs messages conservés",
            "Un contrôle supplémentaire à chaque réception"
        ],
        correct: 0,
        why: "Un nouvel envoi ne crée pas une nouvelle pièce. Gardez les messages, puis comptez les numéros distincts."
    },
    policy: {
        title: "Si deux valeurs diffèrent pour un numéro, quelle consigne appliquez-vous ?",
        options: ["Décider sur la première mesure reçue", "Suspendre la décision jusqu’à vérification",
            "Décider sur la dernière mesure reçue"
        ],
        correct: 1,
        why: "Le réseau peut inverser les messages. Même si les deux valeurs sont acceptables, rien ne garantit laquelle est exacte."
    }
});
export const RULE_KEYS = Object.keys(ruleParts);
export const SAFE_RULE = Object.freeze(Object.fromEntries(RULE_KEYS.map(key => [key, ruleParts[key].correct])));
export const PROBES = [
    [
        ["R11", 20101, 20102],
        ["R12", 19800, 19800],
        ["R13", 20201, 20201]
    ],
    [
        ["R21", 19799, 19799],
        ["R22", 20200, 20200],
        ["R23", 19991, 19992]
    ],
    [
        ["R31", 20004, 20004],
        ["R32", 20200, 20199],
        ["R33", 20202, 20202]
    ]
];
export function probeSolution(index) {
    return probeAnswer(index, "independent").join(" ");
}
export const PROBE_TASKS = {
    independent: {
        title: "Quelle pièce peut quitter le poste ?",
        matches: (a, b) => a === b && valid(a)
    },
    uncertain: {
        title: "Quelle pièce faut-il remesurer à cause de deux valeurs différentes ?",
        matches: (a, b) => a !== b
    },
    rejected: {
        title: "Quelle pièce est confirmée hors des limites ?",
        matches: (a, b) => a === b && !valid(a)
    }
};
export const PROBE_KEYS = Object.keys(PROBE_TASKS);
export function probeAnswer(index, key) {
    return PROBES[index].filter(([, a, b]) => PROBE_TASKS[key].matches(a, b)).map(([id]) => id);
}
