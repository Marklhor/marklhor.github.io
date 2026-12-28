import {
    PROBE_KEYS
} from "./specification";
import {
    transferKeys
} from "./inquiry";
import {
    nextIssue,
    SERIES
} from "./rules";
import {
    EVENT
} from "./progress";
import {
    percent
} from "./domain";
export const cycleSteps = {
    5: [
        ["Quelles pièces faut-il mettre de côté ?", "stop"],
        ["Choisissez les conditions de reprise.", "fix"],
        ["Comparez les trois valeurs de B17. Repérez où la mesure change, corrigez le problème et refaites les essais.",
            "diagnosis"
        ],
        ["Présentez les preuves de reprise.", "submit"]
    ],
    6: [
        ["Construisez votre plan de contrôle.", "scope"],
        ["Relevez les trois séries de contrôle.", "series"],
        ["Calculez le taux et comparez-le au seuil de zéro écart.", "ratio"],
        ["Décidez de la suite et nommez le responsable.", "close"]
    ],
    7: [
        ["Localisez la perte et choisissez une modification.", "patch"],
        ["Rejouez les huit mesures.", "run37"],
        ["Comparez les mesures avant et après lecture du fichier. Faut-il bloquer le lot ?", "count37"],
        ["Présentez votre avis et arbitrez les quatre heures restantes.", "verdict"]
    ]
};
export const phaseNames = ["P · Préparer", "D · Réaliser", "C · Vérifier", "A · Ajuster"];
export const cycleDates = {
    5: "J+7 · Une semaine après la livraison",
    6: "J+30 · Le bilan après un mois",
    7: "J+37 · Une semaine plus tard"
};
export const recoveryStages = {
    stop: 0,
    fix: 1,
    diagnosis: 0,
    diagnosisMeaning: 1,
    ratio: 2,
    close: 3,
    owner: 3,
    rateCheck: 2,
    rateCheckMeaning: 2,
    patch: 0,
    count37: 2,
    release: 2,
    traceCheck: 2,
    traceCheckMeaning: 2,
    verdict: 3,
    evidence: 3,
    prevention: 3,
    schedule: 3,
    defence: 3,
    ...Object.fromEntries([...PROBE_KEYS, ...transferKeys].map(key => [key, 3]))
};
export function activePhase(game) {
    const {
        step,
        answers: a,
        proof,
        finalReady,
        limit
    } = game;
    if (limit > step) return 3;
    const issue = nextIssue(game);
    if (issue) return recoveryStages[issue] ?? 0;
    if (step === 5 && game.tested && game.events?.some(e => e.type === EVENT.RETEST)) {
        if (a.diagnosis !== game.fault) return 0;
        if (!game.tested.every(r => r.ok)) return 1;
    }
    if (step === 5) return a.stop == null ? 0 : a.fix == null ? 1 : a.diagnosis === game.fault && game.tested?.every(
        r => r.ok) ? 3 : 2;
    if (step === 6) {
        if (!game.planned) return 0;
        if (game.collection.length !== SERIES.length) return 1;
        const rate = percent(a.ratio);
        return rate >= 0 && rate <= 100 ? 3 : 2;
    }
    return a.patch == null ? 0 : !proof ? 1 : finalReady ? 3 : 2;
}
export const reactions = {
    verdict: ["Production", "Je peux lancer la série, mais qui autorise la sortie sans les signatures ?",
        "Je réserve le créneau de demain. Je peux préparer le poste ce soir en gardant le lot isolé. Quelle preuve joindrez-vous au dossier ?",
        "Le fournisseur n’est pas habilité à signer pour la qualité. Qui assumera cette dérogation ?"
    ],
    evidence: ["Qualité",
        "Les huit voyants donnent le résultat avant la création du fichier. Comment vérifiez-vous ce que reçoit le client ?",
        "La base contient la bonne valeur. Que lisez-vous quand vous rouvrez le fichier envoyé au client ?",
        "Je peux vérifier les huit mesures sur la version livrée. Comment saurons-nous si le problème revient ?"
    ],
    prevention: ["Fournisseur",
        "Je retiens votre consigne. Dès la première différence, nous bloquons la livraison et transmettons les traces à la qualité.",
        "Si l’export se dégrade demain, combien de lots sortiront avant la revue mensuelle ?",
        "Une valeur centrale peut masquer un arrondi. Comment allez-vous couvrir les deux limites ?"
    ]
};
export function dialogue(key, choice) {
    if (choice === null) return "";
    const [role, ...lines] = reactions[key];
    return role + " · « " + lines[choice] + " »";
}
