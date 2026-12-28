import {
    qualityFields
} from "./quality-copy";
import {
    evaluation
} from "./audit-policy";
export function selectedCheck(key, choice, expected, why = qualityFields[key][2]) {
    return evaluation(key, qualityFields[key][1][choice] || "Sans réponse", choice === expected, why);
}
export function choiceChecks(selection, expected) {
    return Object.keys(expected).map(k => selectedCheck(k, selection[k], expected[k]));
}
