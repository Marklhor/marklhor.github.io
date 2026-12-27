import { workshopCount, Workshop, cycle } from "./rules";
export const fresh = () => ({
    stageHint: 0,
    help: false,
    field: false,
    stage: 0,
    won: false,
    attempts: 0,
    expect: -1,
    patch: -1,
    message: -1,
    trial: -1,
    hint: false,
    journal: false,
    step: 0,
    h: -1,
    evidence: false,
    m: -1,
    p: -1,
    log: [],
    reason: -1,
    feedback: "",
    done: false,
    ux: false,
});
export const hasAllBadges = (items) => items.length === workshopCount && items.every((item) => item.won);
export function stepAllowed(attempt, next, observed) {
    if (attempt.journal || attempt.won || !Object.values(cycle).includes(next)) return false;
    if (attempt.field) return next <= attempt.stage;
    if (next === cycle.do) return attempt.evidence && observed;
    return next === cycle.plan || (attempt.log.length > 0 && attempt.step >= cycle.check);
}
export function evaluate(d, mode, workshop) {
    return d.tests.map(([name, expected, ...arg], i) => {
        const [actual, trace] = d.run(mode, ...arg),
            base = d.run(-1, ...arg)[0];
        const ok = expected === actual,
            was = base === expected;
        return {
            workshop,
            name,
            expected,
            actual,
            base,
            trace,
            ok,
            was,
            i,
            reg: was && !ok,
            fixed: !was && ok,
        };
    });
}
export const count = (rows) => rows.filter((r) => r.ok).length;
export const outcome = (rows) => (rows.some((r) => r.reg) ? 2 : count(rows) === rows.length ? 0 : 1);
export function fieldReport(catalog, index, attempt) {
    const mission = catalog.missions[index];
    const actual = mission.simulate(attempt.trial, undefined, attempt.draft);
    const rows = evaluate(catalog.labs[index], attempt.log.at(-1).m, index);
    const lost = rows.filter((row) => mission.simulate(attempt.trial, row, attempt.draft) !== row.expected);
    return { actual, lost, pass: actual === mission.goal && !lost.length };
}
export function baselinePassed(catalog, index, attempt) {
    const lab = catalog.labs[index],
        last = attempt.log.at(-1);
    return (
        last?.h === lab.cause &&
        !!lab.solutions[last.m] &&
        attempt.reason === lab.why &&
        evaluate(lab, last.m, index).every((row) => row.ok)
    );
}
export function canAward(catalog, index, attempt) {
    const mission = catalog.missions[index];
    return (
        attempt.done &&
        attempt.field &&
        attempt.stage === cycle.act &&
        baselinePassed(catalog, index, attempt) &&
        (index !== Workshop.development || (attempt.seen === 3 && attempt.adopt === 1)) &&
        mission.expected[attempt.expect] === mission.goal &&
        !!mission.choices[attempt.trial] &&
        attempt.approval === catalog.reviews[index][3] &&
        attempt.message === mission.answer &&
        fieldReport(catalog, index, attempt).pass
    );
}
