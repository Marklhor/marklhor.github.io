import {
    metrics
} from "./indicators";
export const EVENT = Object.freeze({
    REASSESS: "RISK_REASSESSED",
    PLAN: "DIAGNOSIS_PLANNED",
    SIGNED: "AGREEMENT_SIGNED",
    INTERPRETED: "LIMITS_EXPLAINED",
    COMPARISON: "CONTROLLED_COMPARISON",
    RETEST: "DIAGNOSTIC_RETEST",
    EXPORT_OK: "EXPORT_VERIFIED",
    PROPOSAL: "INITIAL_PROPOSAL",
    FINAL: "FINAL_PROPOSAL",
    REJECTED: "NEGOTIATION_REFUSED",
    REGRESSION: "REGRESSION_DETECTED",
    HELP: "HELP_APPLIED",
    DECISION: "DECISION_REVIEWED",
    HOLD: "LOT_HELD"
});
export function emitEvent(game, type, data = {}) {
    const snapshot = structuredClone({
        type,
        step: game.step,
        revision: game.revision,
        cycle: game.cycle,
        fault: game.fault,
        ...data
    });
    game.events = Object.freeze([...game.events, freezeEvent(snapshot)]);
}
export function freezeEvent(value) {
    if (value && typeof value === "object") {
        Object.values(value).forEach(freezeEvent);
        Object.freeze(value);
    }
    return value;
}
export const validatedBefore = (game, step) => game.events.some(e => e.step === step && e.type === EVENT.DECISION && !
    e.checkpoint && e.passed);
export function isPendingProof(key, game) {
    return key === "lab" || key === "counter" || (key === "refactor" && game.answers.refactor === 1 && !game
        .regression);
}
export function recordReview(game, results, automatic, checkpoint = null) {
    const step = game.step;
    const errors = results.filter(item => item.key && !item.ok && !item.pending).map(item => item.key);
    const passed = results.every(item => item.ok);
    if (!errors.length && !passed) return;
    const exploration = validatedBefore(game, step);
    if (!exploration) {
        errors.forEach(key => game.missed.add(key));
        if (!passed || automatic) game.first[step] = false;
        else if (!checkpoint) game.first[step] ??= true;
    }
    if (!automatic) game.attempts[step]++;
    const responses = results.filter(item => item.key).map(({
        key,
        chosen,
        ok,
        pending,
        why,
        impact
    }) => ({
        key,
        chosen,
        ok,
        pending,
        why,
        impact
    }));
    emitEvent(game, EVENT.DECISION, {
        checkpoint,
        errors,
        automatic,
        passed,
        exploration,
        responses,
        plan: game.plan || []
    });
}
export function activityLabel(game, step) {
    const counts = metrics(game, step);
    return "Contrôles distincts · " + counts.checks + " | Questions ayant posé difficulté · " + counts.difficulties +
        " | Réponses incorrectes · " + counts.errors +
        " | Nouvelles tentatives · " + counts.retries + " | Réponses aidées · " + counts.assisted;
}
