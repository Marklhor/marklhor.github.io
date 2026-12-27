import { fresh, canAward, baselinePassed } from "../domain/assessment";
import { modes, forecasts, Workshop, cycle } from "../domain/rules";
import {
    validSelection,
    completePlan,
    documentOptions,
    isReleaseApproved,
    actionCount,
    planPage,
    clauseCount,
    createCase,
} from "../domain/mission";

export const storageKey = "marklhor.pdca.v17.atelier";
const version = 17;
const selectionKeys = [
    "observed",
    "action",
    "days",
    "duplicate",
    "seen",
    "adopt",
    "arch",
    "view7",
    "attemptLog",
    "approval",
    "celebrated",
    "hideHint",
];
const savedKeys = [
    ...Object.keys(fresh()).filter((key) => !["feedback", "journal"].includes(key)),
    ...selectionKeys,
];
const select = (source, keys) =>
    Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));
const within = (value, count) => Number.isInteger(value) && value >= 0 && value < count;
const validTree = (value) =>
    value === null ||
    typeof value === "boolean" ||
    Number.isSafeInteger(value) ||
    (typeof value === "object" && Object.values(value).every(validTree));
const caseKeys = Object.keys(createCase(0));

// Les clés historiques sont conservées sur disque. Le prénom et le brouillon restent dans la vue.
export function encodeProgress({ state, files9 }, sessions) {
    return JSON.stringify({
        version,
        index: state.index,
        challengeMode: state.challengeMode,
        modes: sessions.map((list) => list.map((item) => select(item, savedKeys))),
        files9: files9.map((file) => select(file, caseKeys)),
    });
}
function restoreWorkshop(data, index, catalog) {
    if (!data || !validTree(data) || !Array.isArray(data.log)) return;
    const item = { ...fresh(), ...select(data, savedKeys) };
    const lab = catalog.labs[index],
        mission = catalog.missions[index];
    const choices = {
        h: lab.hyp,
        m: lab.solutions,
        p: forecasts,
        reason: lab.reason,
        expect: mission.expected,
        patch: mission.choices,
        trial: mission.choices,
        message: mission.messages,
    };
    for (const [key, options] of Object.entries(choices))
        if (item[key] !== -1 && !within(item[key], options.length)) return;
    if (
        !item.log.every(
            (row) =>
                row &&
                within(row.m, lab.solutions.length) &&
                within(row.h, lab.hyp.length) &&
                within(row.p, forecasts.length),
        )
    )
        return;
    if (![item.step, item.stage].every((n) => Object.values(cycle).includes(n))) return;
    if ((item.step >= cycle.check && !item.log.length) || (item.evidence && item.h < 0)) return;
    if (
        (item.days !== undefined && !Array.isArray(item.days)) ||
        (item.attemptLog !== undefined && !Array.isArray(item.attemptLog))
    )
        return;
    if (item.done && !baselinePassed(catalog, index, item)) return;
    if (item.field && (!item.done || (item.stage >= cycle.check && item.trial < 0))) return;
    if (item.won && !canAward(catalog, index, item)) return;
    if (index === Workshop.orders && item.duplicate) item.orders = "AAB";
    return item;
}
function restoreFile(file) {
    if (
        !file ||
        !validTree(file) ||
        !within(file.path, clauseCount) ||
        !within(file.doc, planPage + 1) ||
        !within(file.active, actionCount)
    )
        return;
    const model = createCase(file.path);
    for (const key of caseKeys) {
        const initial = model[key];
        if (
            Array.isArray(initial) &&
            (!Array.isArray(file[key]) || (initial.length && file[key].length !== initial.length))
        )
            return;
    }
    if (!validSelection(file.picks) || (file.built && !completePlan(file.picks))) return;
    if (!file.view.every((view, i) => within(view, documentOptions[i].length))) return;
    if (
        !file.actions.every((row) => Array.isArray(row) && row.length === 4) ||
        !file.pilot ||
        !file.pilot.config
    )
        return;
    if (
        !Object.entries(model.pilot).every(([key, v]) =>
            Array.isArray(v) ? Array.isArray(file.pilot[key]) : Object.hasOwn(file.pilot, key),
        )
    )
        return;
    return { ...select(file, caseKeys), done: isReleaseApproved(file) };
}
export function decodeProgress(raw, catalog) {
    const data = JSON.parse(raw);
    if (
        !data ||
        ![undefined, version].includes(data.version) ||
        !within(data.index, catalog.labs.length) ||
        typeof data.challengeMode !== "boolean" ||
        !Array.isArray(data.modes) ||
        data.modes.length !== modes.length ||
        !Array.isArray(data.files9) ||
        data.files9.length !== modes.length
    )
        throw new Error("Format V17 incompatible");
    let recovered = false;
    const sessions = data.modes.map((list) =>
        catalog.labs.map((_, index) => {
            const restored = restoreWorkshop(list?.[index], index, catalog);
            if (!restored) recovered = true;
            return restored ?? fresh();
        }),
    );
    const files = data.files9.map((file) => {
        const restored = restoreFile(file);
        if (!restored) recovered = true;
        return restored ?? createCase(0);
    });
    return { sessions, files, index: data.index, challengeMode: data.challengeMode, recovered };
}
