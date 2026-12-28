import {
    ruleParts,
    DIAMETER
} from "./specification";
import {
    mm
} from "./domain";
export function algorithmSteps(rule) {
    const label = key => ruleParts[key].options[rule[key]] || "Instruction à choisir";
    return ["Lire la mesure. " + label("precisionRule") + ".",
        "Regrouper les messages par numéro de pièce.",
        "Si la valeur est répétée, appliquer cette consigne. " + label("repeatRule") + ".",
        "Si les valeurs diffèrent, appliquer cette consigne. " + label("policy") + ".",
        "Pour chaque décision possible, accepter entre " + mm(DIAMETER.min) + " et " + mm(DIAMETER.max) +
        " mm inclus. Refuser en dehors."
    ];
}
export function experimentText(trial) {
    const outcome = trial.accepted.join(", ") || "aucun";
    return (trial.direction === "forward" ? "Prévision : " + trial.forecast + " (" + (trial.prediction || "aucune") +
            "). Résultat : " : "Ordre inverse : ") + trial.accepted.length + " numéro(s) accepté(s) (" + outcome +
        ").";
}
