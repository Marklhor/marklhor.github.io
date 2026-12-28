import {
    riskScore
} from "./assessment";
import {
    percent
} from "./domain";
export const PRACTICE_DATA = [{
        risk: [4, 2, 3],
        rate: [3, 600],
        offsets: [-1, 0, 1]
    },
    {
        risk: [3, 3, 4],
        rate: [2, 500],
        offsets: [0, 1, 0]
    },
    {
        risk: [5, 2, 2],
        rate: [6, 800],
        offsets: [1, -1, 1]
    }
];
export const formatExercise = n => n.toLocaleString("fr-FR");
export function makeExercises(variant) {
    const {
        risk,
        rate,
        offsets
    } = PRACTICE_DATA[variant];
    const [g, f, d] = risk, [faults, total] = rate;
    const score = riskScore(risk),
        percentage = 100 * faults / total;
    const raw = [19801, 20000, 20199];
    const pairs = raw.map((n, i) => [n, n + offsets[i]]);
    const differing = pairs.filter(([a, b]) => a !== b).length;
    const measure = n => (n / 1000).toFixed(3).replace(".", ",");
    return {
        1: {
            key: "riskCheck",
            title: "Gravité " + g + ", fréquence " + f + ", difficulté de détection " + d +
                ". Quelle est la criticité de cet autre défaut ?",
            answer: score,
            why: risk.join(" × ") + " = " + score +
                ". Une détection plus fiable réduit le risque de laisser passer le défaut.",
            prompt: "Un capteur repère mieux le défaut sans changer sa fréquence ni ses conséquences. Quelle note réévaluez-vous ?",
            options: ["La fréquence", "La détection", "La gravité"],
            right: 1,
            reason: "Le capteur améliore la détection. Il ne supprime pas la cause du défaut."
        },
        6: {
            key: "rateCheck",
            title: faults + " fiches sur " + total +
                " contiennent une mesure modifiée dans un autre lot. Quel est le taux en pourcentage ?",
            answer: percentage,
            why: faults + " ÷ " + total + " × 100 = " + formatExercise(percentage) + " %.",
            prompt: "Le contrat exige zéro écart. Que faites-vous de ce lot ?",
            options: ["Le libérer avec une réserve statistique", "Arrondir le taux avant de statuer",
                "L’isoler et rechercher l’origine des écarts"
            ],
            right: 2,
            reason: "Une seule trace inexacte suffit à suspendre la libération."
        },
        7: {
            key: "traceCheck",
            title: "Mesure de départ puis mesure après réouverture du fichier, en mm. " + pairs.map(pair => pair.map(
                measure).join(" → ")).join(" · ") + ". Combien de valeurs ont changé ?",
            answer: differing,
            why: "La comparaison en millièmes donne " + differing + " différence(s) sur trois.",
            prompt: "Les pièces restent dans la tolérance. Quel constat consignez-vous ?",
            options: ["Les dimensions restent acceptables, mais le fichier ne conserve pas les mesures exactes.",
                "Les données sont fidèles puisque le verdict ne change pas.", "Les trois pièces sont hors cote."
            ],
            right: 0,
            reason: "Le respect de la cote et la fidélité de la trace sont deux exigences distinctes."
        }
    };
}
export function exerciseMatches(test, value) {

    const input = String(value).trim();
    if (test.key === "rateCheck") return percent(input) === test.answer;
    return /^\d+$/.test(input) && Number(input) === test.answer;
}
