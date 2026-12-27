import { surveyPolicy, reviewDay } from "./rules";
import { LabCopy } from "./labCopy";

// A test starts with a fresh form. Times are milliseconds from the first request.
const InterventionLab = (() => {
    const Step = Object.freeze({
        interview: 0,
        brief: 1,
        observe: 2,
        build: 3,
        check: 4,
        accept: 5,
        pilot: 6,
        measure: 7,
        decide: 8,
        learn: 9,
    });
    const { rules, faults, devices } = LabCopy;
    const Scenario = Object.freeze({
        switchFile: 0,
        returnUpdated: 1,
        editInPlace: 2,
    });
    const Failure = Object.freeze({
        copy: 0,
        late: 1,
        duplicate: 2,
        consent: 3,
        obsolete: 4,
        unsynced: 5,
    });
    const cases = devices.flatMap((_, device) =>
        [false, true].flatMap((reverse) =>
            [120, 850].map((first) => ({
                device,
                reverse,
                first,
                next: 150,
                gap: 100,
                scenario: Scenario.switchFile,
            })),
        ),
    );
    const Goal = Object.freeze({
        technician: 1,
        selectOnce: 0,
        avoidMistakes: 1,
    });
    const Acceptance = Object.freeze({
        oneEntry: 1,
        switchAndReturn: 4,
        retry: 8,
    });

    function validateBrief(state) {
        if (Object.values(Goal).some((value, index) => state.story[index] !== value)) return 1;
        return state.criteria === Object.values(Acceptance).reduce((mask, bit) => mask | bit, 0) ? 0 : 2;
    }
    const surveyDay = (state) => reviewDay(state.archived.length);
    const sameTest = (left, right) => {
        const fields =
            right.scenario === Scenario.editInPlace ? ["device", "reverse", "scenario"] : Object.keys(right);
        return fields.every((key) => left[key] === right[key]);
    };
    const initial = () => ({
        phase: Step.interview,
        fields: [0, 0, 0],
        unit: 0,
        questions: 0,
        q: -1,
        story: [-1, -1, -1],
        criteria: 0,
        note: 0,
        priority: -1,
        score: 0,
        config: Object.fromEntries(Object.keys(rules).map((key) => [key, false])),
        consult: false,
        observations: [],
        refusals: [],
        reviews: [],
        requirement: 0,
        blocked: [],
        custom: {
            ...cases.find((test) => test.device === 2 && !test.reverse && test.first > test.gap + test.next),
        },
        saved: [],
        attempts: [],
        diagnosed: [],
        archived: [],
        last: null,
        tested: false,
        reason: -1,
        receipt: 0,
        cut: false,
        evidence: -1,
        retained: -1,
        ack: false,
    });

    function simulate(config, test) {
        const { device, reverse, first, next, gap, scenario } = test;
        const start = Number(reverse);
        const returns = scenario === Scenario.returnUpdated;
        const edit = scenario === Scenario.editInPlace;
        const target = returns || edit ? start : 1 - start;
        const arrival = edit ? first : (returns ? 2 : 1) * gap + next;
        // At equal times the oldest response is processed first.
        const delayed = !edit && first > arrival;
        const ignored = delayed && (config.latest || (!returns && config.identity));
        const overwritten = delayed && !ignored;
        const copied = !edit && !returns && device !== 0 && !config.shared && !config.refresh;
        const displayed = copied || overwritten ? start : target;
        const problems = [];
        if (copied) problems.push("copy");
        if (overwritten) problems.push(returns ? "obsolete" : "late");
        if (edit && !config.shared) problems.push("unsynced");
        if (!config.unique) problems.push("duplicate");
        if (!config.confirm) problems.push("consent");
        return {
            start,
            target,
            displayed,
            ignored,
            arrival,
            problems,
            expectedRevision: returns || edit ? 2 : 1,
            actualRevision: (returns && !overwritten) || (edit && config.shared) ? 2 : 1,
        };
    }

    function observe(state) {
        const test = {
            ...state.custom,
        };
        state.last = test;
        const result = simulate(state.config, test);
        if (!result.problems.length) return;
        const faults = result.problems.map((key) => Failure[key]);
        const afterPass = ready(state);
        state.observations.push({
            test,
            afterPass,
            faults,
            series: state.attempts.length,
            config: {
                ...state.config,
            },
        });
        state.tested = false;
        state.receipt = 0;
        state.ack = false;
        state.evidence = state.reason = -1;
    }

    function testPlan(state) {
        const tests = [...cases, ...state.saved];
        for (const { test } of state.observations) {
            if (!tests.some((item) => sameTest(item, test))) tests.push(test);
        }
        return tests;
    }

    function runSuite(state) {
        const rows = testPlan(state).map((test) => {
            const result = simulate(state.config, test);
            const { problems, ...details } = result;
            return {
                test: {
                    ...test,
                },
                ...details,
                faults: problems.map((key) => Failure[key]),
            };
        });
        const attempt = {
            config: {
                ...state.config,
            },
            rows,
            total: rows.length,
            passed: rows.filter((row) => !row.faults.length).length,
            faults: [...new Set(rows.flatMap((row) => row.faults))],
        };
        state.attempts.push(attempt);
        state.ack = false;
        state.receipt = 0;
        state.tested = true;
        state.reason = state.evidence = -1;
        state.retained = -1;
        return attempt;
    }
    const lastRun = (state) => (state.tested ? state.attempts.at(-1) : null);
    const ready = (state) =>
        lastRun(state)?.faults.length === 0 &&
        Object.keys(rules).every((key) => lastRun(state).config[key] === state.config[key]);
    const Requirement = Object.freeze({
        original: 0,
        readable: 1,
        recovery: 2,
    });
    const target = surveyPolicy.targetCount;

    function objection(state) {
        if (!state.config.receiptVisible) return 1;
        if (state.requirement === Requirement.readable && !state.config.accessible) return 2;
        if (state.requirement === Requirement.recovery && !state.config.hint) return 3;
        return 0;
    }
    const accepted = (state) => ready(state) && state.ack && !objection(state);
    const signed = (state) => accepted(state) && state.receipt === 1;
    const canDeploy = (state) =>
        signed(state) && state.score >= target && state.score === survey(state).count;

    function block(state) {
        if (!diagnosisMatches(state)) return;
        const series = state.attempts.length;
        const row = state.evidence;
        const fault = state.reason;
        if (!state.blocked.some((b) => b.series === series && b.row === row && b.fault === fault))
            state.blocked.push({
                series,
                row,
                fault,
            });
    }

    function reconsider(state, requirement) {
        if (![Requirement.readable, Requirement.recovery].includes(requirement)) return;
        state.reviews.push({
            requirement,
            score: state.score,
            series: state.attempts.length,
        });
        revise(state);
        state.requirement = requirement;
    }

    function corrected(state, observation) {
        return (
            state.attempts.length > observation.series &&
            !!lastRun(state)?.rows.some((row) => sameTest(row.test, observation.test) && !row.faults.length)
        );
    }

    function challenged(state) {
        return state.observations.some(
            (item) =>
                item.afterPass &&
                corrected(state, item) &&
                state.blocked.some(
                    (b) =>
                        b.series > item.series &&
                        item.faults.includes(b.fault) &&
                        sameTest(state.attempts[b.series - 1].rows[b.row].test, item.test),
                ),
        );
    }

    function resolved(state, row) {
        return (
            !row.faults.length &&
            (state.observations.some((item) => sameTest(item.test, row.test)) ||
                state.attempts
                    .slice(0, -1)
                    .some((run) => run.rows.some((old) => old.faults.length && sameTest(old.test, row.test))))
        );
    }

    function diagnosisMatches(state) {
        return lastRun(state)?.rows[state.evidence]?.faults.includes(state.reason) === true;
    }

    function meaningful(state, index) {
        const row = lastRun(state)?.rows[cases.length + index];
        return !!row && (resolved(state, row) || row.test.scenario !== Scenario.switchFile);
    }

    function saveCase(state) {
        const test = state.custom;
        if (!state.last || !sameTest(state.last, test)) observe(state);
        if ([...cases, ...state.saved].some((item) => sameTest(item, test))) return false;
        state.saved.push({
            ...test,
        });
        state.tested = false;
        state.reason = state.evidence = state.retained = -1;
        return true;
    }
    // Fictional groups are disjoint. Only an accepted pilot reaches the survey.
    function survey(state) {
        const config = state.config;
        const gains = [
            ["Une seule saisie", config.shared || config.refresh ? 4 : 0],
            ["Confirmation lisible", config.confirm ? 1 : 0],
            ["Aide après coupure", config.hint ? 1 : 0],
            ["Affichage agrandi", config.accessible ? 2 : 0],
        ];
        return {
            gains,
            count: surveyPolicy.baselineCount + gains.reduce((sum, [, value]) => sum + value, 0),
        };
    }

    function rewards(state) {
        const titles = [];
        const run = lastRun(state);
        if (state.questions === 15 && state.phase >= Step.observe) titles.push("Écoute active");
        if (state.diagnosed.length) titles.push("Diagnostic argumenté");
        if (state.blocked.length) titles.push("Prévention");
        if (
            ready(state) &&
            !state.observations.length &&
            !state.refusals.length &&
            state.attempts.every((run) => !run.faults.length)
        )
            titles.push("Premier plan réussi");
        if (
            ready(state) &&
            (run.rows.some((row) => resolved(state, row)) ||
                state.archived.some((count) => count < state.score))
        )
            titles.push("Amélioration vérifiée");
        if (ready(state) && state.saved.some((_, i) => meaningful(state, i))) titles.push("Tests enrichis");
        if (ready(state) && challenged(state)) titles.push("Remise en question");
        if (signed(state)) titles.push("Recette validée");
        if (canDeploy(state) && state.retained >= 0 && meaningful(state, state.retained))
            titles.push("Capitalisation");
        return titles;
    }

    function revise(state) {
        if (state.score) state.archived.push(state.score);
        Object.assign(state, {
            phase: Step.build,
            consult: false,
            tested: false,
            score: 0,
            receipt: 0,
            reason: -1,
            last: null,
            note: 0,
            cut: false,
            ack: false,
            evidence: -1,
            retained: -1,
        });
    }
    return {
        target,
        Requirement,
        observe,
        corrected,
        testPlan,
        block,
        reconsider,
        objection,
        accepted,
        signed,
        canDeploy,
        Step,
        Scenario,
        Failure,
        rules,
        faults,
        devices,
        cases,
        initial,
        simulate,
        runSuite,
        lastRun,
        ready,
        survey,
        rewards,
        revise,
        validateBrief,
        surveyDay,
        diagnosisMatches,
        saveCase,
        meaningful,
    };
})();
export { InterventionLab };
