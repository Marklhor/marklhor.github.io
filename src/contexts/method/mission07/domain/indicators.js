import {
    EVENT
} from "./progress";
import {
    CHECK_IDS
} from "./audit-policy";
import {
    caseAnswers,
    matchesIds,
    CASES,
    parseIds
} from "./inquiry";
import {
    SAFE_RULE,
    RULE_KEYS,
    valid
} from "./specification";
export function metrics(game, step) {
    const difficult = new Set(),
        checked = new Set(),
        pending = new Set();
    let errors = 0,
        retries = 0,
        assisted = 0;
    for (const event of game.events) {
        if (step !== undefined && step !== event.step) continue;
        if (event.type === EVENT.HELP && !event.exploration) assisted += event.keys.length;
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        const answers = event.responses.filter(r => !r.pending);
        if (!event.automatic && answers.some(r => pending.has(r.key))) retries++;
        for (const answer of answers) {
            checked.add(answer.key);
            if (answer.ok) pending.delete(answer.key);
            else {
                difficult.add(answer.key);
                errors++;
                pending.add(answer.key)
            }
        }
    }
    return {
        checks: checked.size,
        difficulties: difficult.size,
        errors,
        retries,
        assisted
    };
}
export function latestSupplementary(game) {
    const checks = new Map();
    for (const event of game.events) {
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        for (const row of event.responses)
            if (CHECK_IDS[row.key]) checks.set(row.key, row.ok);
    }
    return checks;
}
export function supplementaryChecks(game) {
    const checks = latestSupplementary(game);
    return {
        count: checks.size,
        passed: [...checks.values()].filter(Boolean).length
    };
}
export function keyMoments(items, problem) {
    const firstIssue = items.findIndex(problem);
    const recovery = firstIssue < 0 ? -1 : items.findIndex((item, i) => i > firstIssue && !problem(item));
    const keep = new Set([0, firstIssue, recovery, items.length - 1]);
    return items.filter((_, index) => keep.has(index));
}
export function priorityMoments(items, score) {
    if (!items.length) return [];
    const peak = items.reduce((best, item, index) => score(item) > score(items[best]) ? index : best, 0);
    const correction = items.findIndex((item, i) => i > peak && score(item) < score(items[peak]));
    const indices = new Set([0, peak, correction, items.length - 1]);
    return items.filter((_, i) => indices.has(i));
}
export const IMPACT = Object.freeze({
    safety: 5,
    data: 4,
    recovery: 3,
    cost: 2,
    learning: 1
});
export function experimentImpact(trial, rows) {
    const permitted = new Set(caseAnswers(rows)[2]);
    if (trial.accepted.some(id => !permitted.has(id))) return IMPACT.safety;
    if (trial.accepted.length < permitted.size) return IMPACT.recovery;
    if (trial.rule.precisionRule !== SAFE_RULE.precisionRule) return IMPACT.data;
    if (RULE_KEYS.some(k => trial.rule[k] !== SAFE_RULE[k])) return IMPACT.recovery;
    return trial.direction === "forward" && !matchesIds(trial.prediction, trial.accepted) ? IMPACT.learning : 0;
}
export function comparisonHighlights(game) {
    return priorityMoments(game.experiments, trial => experimentImpact(trial, CASES[game.caseIndex]));
}
export const impactGroups = {
    safety: ["release", "stop", "verdict", "guard", "input", "policy", "releasedIds", "update", "patch", "left",
        "right", "lo", "hi"
    ],
    data: ["precision", "precisionRule", "journal", "diagnosisMeaning", "files45", "returnValue", "returnChanges",
        "finalValue", "finalChanges", "routes", "count37", "ratio", "evidence", "traceCheck"
    ],
    recovery: ["fix", "nextAction", "repeat", "prevention", "refactor", "lab", "repeatRule"],
    cost: ["cost", "average", "other", "revised", "revisionPlan", "breakEven", "maximum", "budgetPlan", "tiePlan",
        "tieReason", "trade", "schedule", "packs", "risk", "promise"
    ]
};
export function updateImpact(choice) {
    return ["release", "approve", "install", "sign"].includes(choice) ? IMPACT.safety : IMPACT.recovery;
}
export function correctionImpact(key) {
    const category = Object.keys(impactGroups).find(group => impactGroups[group].includes(key));
    return IMPACT[category] ?? IMPACT.learning;
}
export function observedImpact(key, game) {
    if (key === "releasedIds") {
        const allowed = caseAnswers(CASES[game.caseIndex])[2];
        return parseIds(game.answers[key]).some(id => !allowed.includes(id)) ? IMPACT.safety : IMPACT.recovery;
    }
    if (key === "rows") {
        if (game.rows.some(([n, status]) => !valid(n) && status === "OK")) return IMPACT.safety;
        if (game.rows.some(([n, status]) => valid(n) && status === "NOK")) return IMPACT.recovery;
    }
    return correctionImpact(key);
}
export function resultCounts(game, rows) {
    const passed = rows.filter(row => row.ok);
    const assisted = passed.filter(row => game.assisted.has(row.key)).length;
    const direct = passed.filter(row => !game.assisted.has(row.key) && !game.missed.has(row.key)).length;
    return {
        total: rows.length,
        passed: passed.length,
        direct,
        corrected: passed.length - direct - assisted,
        assisted
    };
}
export function supplementaryResults(game) {
    return resultCounts(game, Array.from(latestSupplementary(game), ([key, ok]) => ({
        key,
        ok
    })));
}
