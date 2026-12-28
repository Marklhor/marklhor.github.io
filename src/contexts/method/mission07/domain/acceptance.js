import {
    RELEASE_MODES,
    compareVersion,
    followUp,
    pairedReadings
} from "./quality";
import {
    reception,
    differences
} from "./audit-policy";
import {
    valid
} from "./specification";
import {
    matchesIds
} from "./inquiry";
export const RETURN_SCENARIOS = Object.freeze({
    exact: null,
    partial: {
        id: "D3",
        file: 19800
    },
    regression: {
        id: "R4",
        file: 20001
    }
});
export const RETURN_KEYS = Object.freeze({
    initial: ["returnValue", "returnChanges", "returnDecision"],
    final: ["finalValue", "finalChanges", "finalDecision"]
});
export function pickScenario() {
    const ids = Object.keys(RETURN_SCENARIOS);
    return ids[Math.floor(Math.random() * ids.length)];
}
export function returnTrial(scenario = "exact") {
    const version = RELEASE_MODES.indexOf("exact");
    const rows = compareVersion(version, followUp);
    const pairs = pairedReadings(version);
    const fault = RETURN_SCENARIOS[scenario];
    if (fault === undefined) throw new RangeError("Scénario inconnu");
    if (fault) {
        const row = rows.find(item => item.id === fault.id);
        row.file = fault.file;
        if (row.source === "import") pairs.find(pair => pair.raw === row.raw).imported = row.file;
    }
    return {
        rows,
        pairs
    };
}
export function returnVerified(trial) {
    return reception(trial?.rows, trial?.pairs) === "approve";
}
export function outsideIds(rows) {
    return rows.filter(row => !valid(row.raw)).map(row => row.id).sort();
}
export function changedIds(trial) {
    const ids = new Set(differences(trial.rows).map(row => row.id));
    for (const pair of trial.pairs) {
        if (pair.instrument !== pair.raw) ids.add(trial.rows.find(r => r.kind === "new" && r.raw === pair.raw).id);
    }
    return [...ids].sort();
}
export function returnChecks(trial, answer) {
    const verdict = reception(trial?.rows, trial?.pairs);
    if (verdict === "incomplete" || !answer) return null;
    const changed = changedIds(trial);
    return {
        parts: matchesIds(answer.parts, outsideIds(trial.rows)),
        changes: changed.length ? matchesIds(answer.changes, changed) : answer.changes?.trim().toLowerCase() ===
            "aucune",
        decision: answer.decision === (verdict === "approve" ? "sign" : "hold")
    };
}
export function validReturn(trial, answer) {
    const checks = returnChecks(trial, answer);
    return !!checks && Object.values(checks).every(Boolean);
}
export function closedControl(game) {
    const result = reception(game.batch, game.pairs);
    if (result !== "hold") return result === "approve";
    if (game.refusal) {
        const {
            trial,
            answer
        } = game.refusal;
        if (!validReturn(trial, answer) || returnVerified(trial)) return false;
    }
    return returnVerified(game.recheck) && validReturn(game.recheck, game.returnAnswer);
}
