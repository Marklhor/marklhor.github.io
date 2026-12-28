import {
    risks,
    mm
} from "./domain";
import {
    firstDecision
} from "./awards";
import {
    riskScore
} from "./assessment";
import {
    FAULTS,
    REPAIRS
} from "./rules";
import {
    RULE_KEYS,
    ruleParts
} from "./specification";
import {
    experimentText
} from "./simulation-lab";
import {
    EVENT
} from "./progress";
export function riskHistory(game) {
    return risks.map(([name, ...scores], index) => {
        const key = "score" + index;
        const first = firstDecision(game, key)?.find(r => r.key === key);
        return name + " · " + scores.join(" × ") + " = " + riskScore(scores) +
            (first && !first.ok ? " · Premier calcul proposé : " + first.chosen : "");
    });
}
export function describeCycle(trial) {
    const status = trial.completed ? "Vous avez expliqué l’écart et vérifié la correction." : trial.passed ?
        "Essai réussi." : "Diagnostic ou correction à revoir.";
    return "Cycle " + trial.cycle + " · Révision " + trial.revision + " · Essais : " + trial.attempts +
        ". Hypothèse : " + FAULTS[trial.hypothesis] + ". Essai : " + REPAIRS[trial.repair] + ". " + status;
}
export function testReport(trial) {
    const instructions = RULE_KEYS.map(k => ruleParts[k].options[trial.rule[k]]);
    const observations = trial.result.map(([id, n, status, count]) => id + " · " + (n === null ?
        "mesures en conflit" : mm(n) + " mm") + " · " + status + " · contrôles : " + count);
    return [experimentText(trial), instructions.join(". "), ...observations];
}
export function describeEvidence(e) {
    const measures = e.rows.map(r => mm(r.raw) + " → " + mm(r.result)).join(" / ");
    return "Cycle " + e.cycle + "." + e.revision + " · " + measures + " mm";
}
export function pairText(r) {
    return "Départ " + mm(r.raw) + " · instrument " + mm(r.instrument) + " · import " + mm(r.imported) + " mm";
}
export function rowText({
    id,
    raw,
    file
}) {
    return id + " · " + mm(raw) + " → " + mm(file) + " mm";
}
export function outcomeSummary(game) {
    const first = game.first.filter(Boolean).length;
    const independent = !game.events.some(e => e.type === EVENT.HELP && !e.exploration);
    return "Mission réussie · " + first + " étapes sur 8 réussies au premier passage · " + (independent ?
        "sans correction automatique" : "avec accompagnement");
}
