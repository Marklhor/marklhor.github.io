import { InterventionLab } from "../domain/simulation";
export function createPilotController(session) {
    const { Step, rules, ready, lastRun, runSuite, survey, revise } = InterventionLab;
    const actions = {
        story: (a) => {
            a.phase = Step.brief;
        },
        listen: (a) => {
            a.phase = Step.interview;
        },
        spec(a) {
            a.note = InterventionLab.validateBrief(a);
            if (!a.note) a.phase = Step.observe;
        },
        cut(a) {
            a.cut = !a.cut;
        },
        feedback(a) {
            if (a.phase !== Step.accept || !ready(a)) return;
            a.ack = true;
            const reason = InterventionLab.objection(a);
            if (reason && !a.refusals.some((item) => item.series === a.attempts.length))
                a.refusals.push({
                    series: a.attempts.length,
                    reason,
                });
        },
        block(a) {
            InterventionLab.block(a);
        },
        interview(a) {
            a.consult = true;
        },
        readability(a) {
            InterventionLab.reconsider(a, InterventionLab.Requirement.readable);
        },
        recovery(a) {
            InterventionLab.reconsider(a, InterventionLab.Requirement.recovery);
        },
        baseline(a) {
            if (a.fields.every((n) => n === 1)) a.phase = Step.build;
            else a.note = 3;
        },
        prototype(a) {
            if (a.phase === Step.build) a.phase = Step.check;
        },
        direction(a) {
            a.custom.reverse = !a.custom.reverse;
            a.last = null;
        },
        run(a) {
            InterventionLab.observe(a);
        },
        save(a) {
            a.note = InterventionLab.saveCase(a) ? 0 : 5;
        },
        suite(a, f) {
            const run = runSuite(a);
            a.reason = -1;
            session.recordEvent(f, run.faults.length ? 19 : 8);
        },
        revise(a, f) {
            session.recordEvent(f, 25);
            revise(a);
        },
        accept(a) {
            if (a.phase === Step.check && ready(a)) a.phase = Step.accept;
        },
        sign(a, f) {
            if (a.phase !== Step.accept || !InterventionLab.accepted(a)) return;
            a.receipt = 1;
            a.phase = Step.pilot;
            session.recordEvent(f, 26);
        },
        measure(a, f) {
            if (a.phase !== Step.pilot || !InterventionLab.signed(a)) return;
            a.score = survey(a).count;
            a.phase = Step.measure;
            session.recordEvent(f, 22, a.score);
        },
        assess(a) {
            if (a.phase !== Step.measure) return;
            a.phase = Step.decide;
        },
        standard(a, f) {
            if (a.phase !== Step.decide || !InterventionLab.canDeploy(a)) return;
            a.phase = Step.learn;
            session.recordEvent(f, 10);
        },
    };

    function diagnose(a, n, f) {
        const run = lastRun(a);
        a.reason = n;
        if (!InterventionLab.diagnosisMatches(a)) {
            a.note = 4;
            return;
        }
        if (!a.diagnosed.includes(n)) a.diagnosed.push(n);
        session.recordEvent(f, 21, n);
    }

    function handle(f, data) {
        const key = Object.keys(data)[0],
            value = data[key],
            n = Number(value);
        const a = f.pilot,
            previous = a.phase;
        const action = data.pilotAction || data.act13;
        if (
            !action &&
            ![
                "ask",
                "word0",
                "word1",
                "word2",
                "criterion",
                "rule",
                "labdevice",
                "row",
                "scenario",
                "labcause",
                "labpriority",
            ].includes(key)
        )
            return false;
        a.note = 0;
        if (action?.startsWith("retain-")) {
            const i = Number(action.slice(7));
            if (InterventionLab.meaningful(a, i)) a.retained = i;
        } else if (action?.startsWith("replay-")) {
            a.custom = {
                ...a.saved[Number(action.slice(7))],
            };
            actions.run(a);
        } else if (action) actions[action](a, f);
        else if (key === "ask") {
            a.questions |= 1 << n;
            a.q = n;
        } else if (key.startsWith("word")) a.story[Number(key.at(-1))] = n;
        else if (key === "criterion") a.criteria ^= 1 << n;
        else if (key === "rule" && Object.hasOwn(rules, value)) a.config[value] = !a.config[value];
        else if (key === "row") {
            a.evidence = n;
            a.reason = -1;
        } else if (key === "scenario") {
            a.custom.scenario = n;
            a.last = null;
        } else if (key === "labdevice") {
            a.custom.device = n;
            a.last = null;
        } else if (key === "labcause") diagnose(a, n, f);
        else if (key === "labpriority") {
            a.priority = n;
            session.recordEvent(f, 24, n);
        }
        session.updateApproval("#month12", previous !== a.phase);
        if (a.note) session.focus("[role=alert]", true);
        else if (action === "suite") session.focus("#testSummary", true);
        else if (action === "run" || action?.startsWith("replay-")) session.focus(".flowLab", true);
        return true;
    }

    function rangeInput(event) {
        const field = event.target.dataset.timeLab;
        if (!field) return;
        const a = session.currentMission().pilot;
        a.custom[field] = Number(event.target.value);
        a.last = null;
    }
    return {
        handle,
        rangeInput,
    };
}
