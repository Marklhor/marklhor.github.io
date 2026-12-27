import { canAward, evaluate, fieldReport, fresh } from "./assessment";
import { cycle, Workshop } from "./rules";

// Le carnet et le cube utilisent les mêmes essais vérifiables que le parcours Découverte.
export function createDemoAttempts(catalog) {
    return catalog.labs.map((lab, index) => {
        const mission = catalog.missions[index];
        const prototype = lab.solutions.findIndex((_, choice) =>
            evaluate(lab, choice, index).every((result) => result.ok),
        );
        const attempt = {
            ...fresh(),
            h: lab.cause,
            m: prototype,
            p: 0,
            evidence: true,
            reason: lab.why,
            log: [{ h: lab.cause, m: prototype, p: 0 }],
            step: cycle.act,
            done: true,
            field: true,
            stage: cycle.act,
            expect: mission.expected.indexOf(mission.goal),
            approval: catalog.reviews[index][3],
            message: mission.answer,
            celebrated: true,
        };
        if (index === Workshop.development) Object.assign(attempt, { seen: 3, arch: 1, adopt: 1 });
        const trial = mission.choices.findIndex(
            (_, choice) => fieldReport(catalog, index, { ...attempt, trial: choice }).pass,
        );
        Object.assign(attempt, { trial, patch: trial, attempts: 1, attemptLog: [trial] });
        attempt.won = canAward(catalog, index, attempt);
        return attempt;
    });
}
