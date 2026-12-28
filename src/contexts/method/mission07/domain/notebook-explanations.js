import { DELAYS, SHIFT_HOURS, TECHNICIAN, breakEvenPercent, delayScenario, explainMismatch } from "./audit-policy";
import { CASES } from "./inquiry";
import { mm } from "./domain";
import { DIAMETER, valid } from "./specification";

const trials = delayScenario("client1");
const delivery = delayScenario("client2");
const difference = delivery.direct - trials.direct;
const revised = delayScenario("client1", TECHNICIAN.revisedProbability);
const limits = mm(DIAMETER.min) + " et " + mm(DIAMETER.max) + " mm";

function averageCost(probability, amount) {
    return "On ajoute à la pénalité le coût du rappel pondéré par sa probabilité. " +
        trials.direct + " + " + probability * 100 + " % × " + TECHNICIAN.extraCost + " = " + amount + " €.";
}

export const economicReasons = {
    risk: "Les deux tâches mobilisent la même équipe au même moment. La tâche qui attend prend " + SHIFT_HOURS + " h de retard.",
    promise: "Seul le client dont le créneau se décale doit accepter une nouvelle heure. Son accord permet de tenir le deuxième engagement.",
    trade: "Décaler les essais réduit la pénalité immédiate de " + difference + " €. Décaler la livraison évite en revanche le risque de rappeler le technicien.",
    tieReason: "À coût moyen égal, le risque reste différent. Le pire scénario coûte " + trials.worst + " € si les essais sont décalés et " + delivery.worst + " € si la livraison est décalée.",
    breakEven: "Reporter les essais économise " + delivery.direct + " − " + trials.direct + " = " + difference +
        " €. Le risque de rappel annule cette économie à " + difference + " ÷ " + TECHNICIAN.extraCost +
        " × 100 = " + breakEvenPercent() + " %. À ce seuil, les deux reports coûtent en moyenne " + delivery.direct + " €.",
    revised: averageCost(TECHNICIAN.revisedProbability, revised.average),
    maximum: "Si le technicien doit revenir, sa facture s’ajoute à la pénalité. " +
        trials.direct + " + " + TECHNICIAN.extraCost + " = " + trials.worst + " €.",
    budgetPlan: "Le report de la livraison reste à " + delivery.worst + " € même dans le pire des cas. Celui des essais peut atteindre " +
        trials.worst + " €. Un plafond se vérifie sur le maximum, pas sur la moyenne.",
    revisionPlan: "Après le rappel, décaler les essais coûte en moyenne " + revised.average + " €, contre " +
        delivery.average + " € pour la livraison. Maintenir les essais évite le risque de déplacement."
};

function explainExperiment(game, answer) {
    const id = answer.split(" · ")[0];
    const trial = game.experiments?.findLast(item =>
        item.direction === "forward" && explainMismatch(item)?.id === id);
    if (!trial) return;
    const { value, reason } = explainMismatch(trial);
    const values = CASES[game.caseIndex].filter(([key]) => key === id).map(([, n]) => mm(n));
    const reading = id + " a transmis " + values.join(" puis ") + " mm. ";
    if (reason === "conflict") return reading + "Les mesures diffèrent. Aucune ne peut être retenue sans vérification.";
    const decision = reason === "accepted" ? "La valeur retenue est dans la plage autorisée" : "La valeur retenue est hors de la plage autorisée";
    return reading + "Le programme a retenu " + mm(value) + " mm. " + decision + " entre " + limits +
        ", bornes incluses." + (new Set(values).size > 1 ? " Or les mesures divergent. Il fallait suspendre la décision." : "");
}

function describeChange({ id, raw, file }) {
    const change = id + " passe de " + mm(raw) + " à " + mm(file) + " mm. ";
    if (valid(raw) === valid(file)) return change + "Le verdict reste le même, mais le fichier ne restitue plus la mesure exacte.";
    return change + (valid(raw)
        ? "Si on se fiait au fichier, la pièce conforme serait refusée à tort."
        : "La pièce est hors tolérance. Si on se fiait au fichier, elle pourrait être acceptée à tort.");
}

export function diagnosticResult(trial) {
    const faithful = trial.rows.every(row => row.ok);
    if (!trial.identified) return faithful
        ? "Les mesures sont justes, mais la cause reste à démontrer."
        : "Reprendre le diagnostic et la correction.";
    return faithful
        ? "Cause confirmée et mesures fidèles."
        : "Cause trouvée, correction à revoir.";
}

export function explainControl(game, key, answer) {
    if (key === "reasoning") return explainExperiment(game, answer);
    if (key === "cost") {
        const { margin, hourly } = Number(answer.replace(/\D/g, "")) === trials.direct ? DELAYS.client1 : DELAYS.client2;
        return "La marge n’est pas facturée. (" + SHIFT_HOURS + " − " + margin.toLocaleString("fr-FR") + ") h × " + hourly + " €/h = " + answer + ".";
    }
    if (key === "average" || key === "other") {
        return Number(answer.replace(/\D/g, "")) === trials.average
            ? averageCost(TECHNICIAN.missProbability, trials.average)
            : "Le technicien reste disponible pour les essais. Seule la pénalité de livraison de " + delivery.direct + " € est due.";
    }
    if (!game.batch) return;
    if (key === "returnValue" || key === "finalValue") {
        const outside = game.batch.filter(row => !valid(row.raw)).map(row => row.id + " (" + mm(row.raw) + " mm)");
        return "Les mesures de départ hors de la plage comprise entre " + limits + " sont celles de " +
            outside.join(", ") + ". Chaque pièce compte, même si deux mesures sont identiques.";
    }
    if (key === "returnChanges" || key === "finalChanges") {
        const trial = key === "returnChanges" && game.refusal ? game.refusal.trial : game.recheck;
        const changes = trial.rows.filter(row => row.raw !== row.file);
        return changes.length ? changes.map(describeChange).join(" ")
            : "Chaque valeur relue correspond à la mesure de départ. Le fichier est fidèle, y compris pour les pièces hors tolérance.";
    }
}
