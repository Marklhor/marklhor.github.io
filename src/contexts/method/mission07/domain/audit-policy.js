import {
    completeCampaign,
    consistentProof,
    interpretRoutes
} from "./quality";
import {
    matchesIds,
    parseIds
} from "./inquiry";
import {
    valid
} from "./specification";
import {
    EVENT
} from "./progress";
export const DELAYS = Object.freeze({
    client1: {
        hourly: 450,
        margin: 1
    },
    client2: {
        hourly: 700,
        margin: 0.5
    }
});
export const SHIFT_HOURS = 2;
export const affectedClient = plan => plan.includes("prep") ? "client2" : "client1";
export function costOfDelay(client) {
    const {
        hourly,
        margin
    } = DELAYS[client];
    return Math.max(0, SHIFT_HOURS - margin) * hourly;
}
export const TECHNICIAN = Object.freeze({
    missProbability: 0.2,
    revisedProbability: 0.3,
    extraCost: 2500
});
export function delayScenario(client, probability = TECHNICIAN.missProbability) {
    const direct = costOfDelay(client);
    const extra = client === "client1" ? TECHNICIAN.extraCost : 0;
    return {
        direct,
        average: direct + extra * probability,
        worst: direct + extra
    };
}
export const differences = rows => rows.filter(r => r.raw !== r.file);
export function expectedDecision(rows) {
    if (!completeCampaign(rows)) return "incomplete";
    return differences(rows).length ? "hold" : "approve";
}
export function correctFiles(rows, text) {
    if (!completeCampaign(rows)) return false;
    const ids = differences(rows).map(r => r.id).sort();
    return rows.length > 0 && (ids.length ? matchesIds(text, ids) : text.trim().toLowerCase() === "aucune");
}
export function explainMismatch(trial) {
    const predicted = parseIds(trial.prediction);
    const id = predicted.find(key => !trial.accepted.includes(key)) ?? trial.accepted.find(key => !predicted.includes(
        key));
    if (!id) return null;
    const [, value] = trial.result.find(row => row[0] === id);
    const reason = value === null ? "conflict" : valid(value) ? "accepted" : "outside";
    return {
        id,
        value,
        reason
    };
}
export const CHECK_IDS = Object.freeze({
    period: "Q7.A",
    metric: "Q7.B",
    threshold: "Q7.C",
    risk: "Q8.8a",
    promise: "Q8.8b",
    cost: "Q8.8c",
    trade: "Q8.8d",
    average: "Q8.8e",
    other: "Q8.8f",
    revised: "Q8.8g",
    revisionPlan: "Q8.8h",
    breakEven: "Q8.8i",
    tiePlan: "Q8.8j",
    tieReason: "Q8.8k",
    method: "Q8.F3",
    routes: "Q8.F4",
    reasoning: "Q8.E",
    files45: "Q8.F1",
    update: "Q8.F2",
    nextAction: "Q8.F5",
    repeat: "Q8.F6",
    returnValue: "Q8.F7",
    returnChanges: "Q8.F8",
    returnDecision: "Q8.F9",
    finalValue: "Q8.F10",
    finalChanges: "Q8.F11",
    finalDecision: "Q8.F12",
    budgetPlan: "Q8.8l",
    maximum: "Q8.8m"
});
export function evaluation(key, chosen, ok, why) {
    return {
        key,
        chosen,
        ok,
        why
    };
}
export function lastCheck(game, key) {
    for (const event of game.events.slice().reverse()) {
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        const row = event.responses.find(r => r.key === key);
        if (row) return row;
    }
}
export function committeeTargets(plan) {
    const client = affectedClient(plan);
    return {
        risk: client,
        promise: client,
        trade: client === "client1" ? "cheap" : "protect"
    };
}
export function costMatches(plan, value) {
    return /^\d+$/.test(value) && Number(value) === costOfDelay(affectedClient(plan));
}
export function averageMatches(plan, value) {
    return /^\d+$/.test(value) && Number(value) === delayScenario(affectedClient(plan)).average;
}
export function moneyMatches(value, amount) {
    return /^\d+$/.test(value) && Number(value) === amount;
}
export function alternativeCost(plan) {
    return delayScenario(affectedClient(plan) === "client1" ? "client2" : "client1").average;
}
export function breakEvenPercent() {
    return 100 * (costOfDelay("client2") - costOfDelay("client1")) / TECHNICIAN.extraCost;
}
export function revisedOptions(probability = TECHNICIAN.revisedProbability) {
    const estimates = Object.fromEntries(Object.keys(DELAYS).map(id => [id, delayScenario(id, probability)]));
    const minimum = Math.min(...Object.values(estimates).map(option => option.average));
    const choices = Object.keys(estimates).filter(id => estimates[id].average === minimum);
    return {
        estimates,
        choices
    };
}
export function reception(batch, pairs) {
    if (!consistentProof(batch, pairs)) return "incomplete";
    return expectedDecision(batch) === "approve" && interpretRoutes(pairs) === "neither" ? "approve" : "hold";
}
export const EXPENSE_LIMIT = 1500;
export function affordablePlans(limit = EXPENSE_LIMIT) {
    return Object.keys(DELAYS).filter(id => delayScenario(id).worst <= limit);
}
export const TIE_REASONS = Object.freeze({
    client1: "delivery",
    client2: "ceiling"
});
export function justifiedTie(plan, reason) {
    return revisedOptions(breakEvenPercent() / 100).choices.includes(plan) && TIE_REASONS[plan] === reason;
}
