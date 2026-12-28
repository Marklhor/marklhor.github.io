import { cyclesCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { cyclesText as copyText } from "../../domain/messages";
import { resolvePending, nextIssue } from "../../domain/rules";
import { cycleSteps, activePhase, phaseNames, cycleDates } from "../../domain/cycles";
export function createCycles(session) {
    function updateQueue(key) {
        const {
            step,
            queues
        } = session.state;
        if (step < 5 || !session.state.reports[step]?.some(row => row.key === key)) return;
        queues[step] = (queues[step] || []).filter(k => session.keyNode(k));
        if (step === 7 && !session.state.proof) {
            queues[step] = [];
            return
        }
        if (step === 5 && ["diagnosis", "diagnosisMeaning"].includes(key) && !session.state.tested) {
            queues[step] = queues[step].filter(k => !["diagnosis", "diagnosisMeaning"].includes(k));
            return;
        }
        const row = session.assemble().find(item => item.key === key);
        if (row) resolvePending(session.state, key, row.ok);
    }

    function cyclePanel(i) {
        return cycleSteps[i] ? h("section", {
            "class": "cycle",
            "id": "cycle"
        }, [phaseView(i)]) : "";
    }

    function phaseView(i, selected = activePhase(session.state)) {
        const limit = activePhase(session.state);
        const [instructions, primary] = cycleSteps[i][selected];
        const failed = selected === limit ? nextIssue(session.state) : null;
        const retry = session.state.step === 5 && session.state.tested && limit < 2 && selected === limit;
        const target = failed || (retry ? (limit === 0 ? "diagnosis" : "diagnosisMeaning") : primary);
        const prompt = failed ? copyText.reprenezLaQuestionIndiqueePuisVerifiezDe : retry ? (
            limit === 0 ? copyText.reprenezLesTroisValeursDeB17Ou :
            copyText.laCauseEstTrouveeModifiezLaCorrection) : instructions;
        const done = session.state.limit > i;
        const controls = phaseNames.map((name, n) => {
            const status = failed && n === limit ? copyText.aReprendre : done ? copyText.validee : n > limit ?
                copyText.aVenir :
                n === limit ? copyText.enCours : copyText.renseignee;
            return h("button", {
                "data-cycle": n,
                "aria-pressed": n === selected,
                disabled: (n > limit)
            }, [name, h("small", null, [status])]);
        });
        const labels = {
            submit: copyText.allerALaValidation,
            scope: copyText.definirLeControle,
            series: copyText.releverLesDonnees,
            run37: copyText.allerAuBancDEssai
        };
        const link = labels[target] ? h("button", {
                "data-focus-action": target
            }, [labels[target]]) :
            h("button", {
                "data-jump": target
            }, [words.allerA, session.numberFor(i, target)]);
        const pending = (session.state.queues[i] || []).map(k => session.numberFor(i, k));
        const message = pending.length ? copyText.aReprendre2 + pending.join(" puis ") : session.state.loop?.step ===
            i ?
            session.state.loop.message : "";
        const loop = message && !done ? h("p", {
            "class": "returnPath",
            "role": "status"
        }, ["↶ ", message]) : "";
        return [h("strong", null, [cycleDates[i]]), session.cycleDrawing(i, limit, selected), h("div", {
            "class": "phaseChoices"
        }, [controls]), loop, h("p", null, [prompt]), link];
    }

    function refreshCycle(selected) {
        const panel = session.$("cycle");
        if (!panel) return;
        session.mountView(panel, phaseView(session.state.step, selected));
        if (selected !== undefined) panel.querySelector('[aria-pressed=true]').focus({
            preventScroll: true
        });
    }

    function updateHearing(key) {
        if (session.$("briefing")) session.mountView(session.$("briefing"), session.briefing());
    }

    function committeeField([key, title, options]) {
        return session.ask(key, title, options);
    }
    return {
        updateQueue,
        cyclePanel,
        phaseView,
        refreshCycle,
        updateHearing,
        committeeField
    };
}
