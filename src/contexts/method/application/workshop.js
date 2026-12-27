import { workshopCopy as copy } from "../domain/workshop.content";
import { reactive } from "vue";
import { createCatalog } from "../domain/catalog";
import {
    fresh,
    count,
    outcome,
    evaluate,
    fieldReport,
    canAward,
    hasAllBadges,
    stepAllowed,
    baselinePassed,
} from "../domain/assessment";
import { forecasts, modeLabels, maximumOrders, Workshop } from "../domain/rules";
export function createWorkshop({ focus, openCube, openBook, restart, confirmReset }) {
    const state = reactive({
        index: 0,
        challengeMode: false,
        paused: false,
    });
    const catalog = createCatalog();
    const { labs, missions, workshopStories } = catalog;
    const modes = reactive(modeLabels.map(() => labs.map(fresh)));
    const session = {
        ...catalog,
        focus,
        openCube,
        openBook,
        forecasts,
        state,
        restart,
        get index() {
            return state.index;
        },
        get challengeMode() {
            return state.challengeMode;
        },
        get saved() {
            return modes[Number(state.challengeMode)];
        },
        get s() {
            return session.saved[state.index];
        },
        get d() {
            return session.labs[state.index];
        },
        $mode: () => modeLabels[Number(state.challengeMode)],
        progress: () => session.saved.filter((x) => x.won).length,
        allBadges: () => hasAllBadges(session.saved),
        totalCases: labs.reduce((total, lab) => total + lab.tests.length + 1, 0),
        results: (mode) => evaluate(session.d, mode, session.index),
        report: () => fieldReport(catalog, session.index, session.s),
        hasActivity: () => modes.some((list) => list.some((item) => item.done)),
        choose,
        select,
        reset,
        markHelp,

        count,
        outcome,
        enough,
    };

    function enough() {
        const { s, index } = session;
        const mask = s.observed || 0;
        return [
            (mask & 3) === 3,
            mask === 7,
            (mask & 3) > 0 && s.days?.join() === "2,3",
            s.duplicate && new Set(s.orders || "").size > 1,
            mask & 1 && mask & 6,
            mask === 7,
        ][index];
    }

    function markHelp() {
        if (!session.s.won) {
            session.s.help = true;
        }
    }

    function select(i) {
        if (labs[i]) {
            state.index = i;
            session.focus(".workshop", true);
        }
    }
    function reset() {
        if (!confirmReset()) return;
        session.saved[state.index] = fresh();
        select(state.index);
    }
    function observe(k) {
        const { s, index } = session;
        s.action = k;
        s.observed = (s.observed || 0) | (1 << k);
        if (index === Workshop.planning && k > 1) {
            const days = s.days || [];
            s.days = days.includes(k) ? days.filter((x) => x !== k) : [...days.slice(-1), k].sort();
        }
        if (index !== Workshop.orders) return;
        if (k === 3) {
            s.orders = "";
            s.duplicate = false;
            return;
        }
        const orders = s.orders || "";
        if (orders.length >= maximumOrders) return;
        if (k === 0 && !orders) s.orders = "A";
        if (k === 1 && orders) {
            s.orders += orders.at(-1);
            s.duplicate = true;
        }
        if (k === 2 && orders) s.orders += String.fromCodePoint(65 + new Set(orders).size);
    }

    function step(n) {
        const { s } = session;
        s.step = n;
        s.feedback = "";
        session.focus("#panel", true);
    }

    function resetTrial() {
        const { s } = session;
        s.h = -1;
        s.evidence = false;
        s.m = -1;
        s.p = -1;
        s.reason = -1;
        s.done = false;
        s.ux = false;
        step(0);
    }

    function advance(stage) {
        const { s } = session;
        s.stage = stage;
        s.feedback = "";
        session.focus("#panel", true);
    }

    function quest(task) {
        const { index, s, saved, report } = session;
        const m = missions[index];
        switch (task) {
            case "start":
                s.field = true;
                advance(0);
                break;
            case "baseline":
                s.field = false;
                session.focus("#panel", true);
                break;
            case "field":
                advance(0);
                break;
            case "target":
                if (m.expected[s.expect] === m.goal) advance(1);
                else {
                    s.feedback = workshopStories[index].expect[s.expect];
                }
                break;
            case "hint":
                markHelp();
                s.hint = true;

                break;
            case "bench":
                s.trial = s.patch;
                (s.attemptLog ??= []).push(s.trial);
                s.attempts++;
                s.approval = null;
                s.message = -1;
                advance(2);
                break;
            case "repair":
                s.patch = -1;
                advance(1);
                break;
            case "handoff":
                if (report().pass) advance(3);
                break;
            case "backtest":
                advance(2);
                break;
            case "award":
                if (canAward(catalog, index, s)) {
                    s.won = true;
                    if (session.allBadges() && !s.celebrated) {
                        saved.forEach((item) => (item.celebrated = true));
                        session.openCube(true);
                        return;
                    }
                    session.focus("#panel", true);
                } else {
                    s.feedback = workshopStories[index].message[s.message];
                }
                break;
            case "journal":
                s.journal = true;
                session.focus("#panel", true);
                break;
            case "closeJournal":
                s.journal = false;
                session.focus("#panel", true);
                break;
            case "again":
                reset();
                break;
        }
    }
    function choose({ group, value, cmd: task, lab, step: n, action, arch, adopt, path }) {
        const { s, index, d, saved, results } = session;
        if (action != null) return observe(+action);
        if (arch != null) {
            s.arch = +arch;
            s.seen = (s.seen || 0) | (1 << s.arch);
            s.adopt = null;
            return;
        }
        if (adopt != null) {
            s.adopt = +adopt;
            return;
        }
        if (path != null) {
            s.view7 = +path;
            return;
        }
        if (lab !== undefined) return select(+lab);
        if (n !== undefined && !stepAllowed(s, +n, !state.challengeMode || enough())) return;
        if (n !== undefined && s.field) return advance(+n);
        if (n !== undefined) {
            if (+n >= 2) {
                const t = s.log.at(-1);
                s.h = t.h;
                s.evidence = true;
                s.m = t.m;
                s.p = t.p;
            }
            return step(+n);
        }
        if (group) {
            if (group === "h") {
                s.evidence = false;
                s.m = s.p = -1;
            }
            if (group === "m" && s.m !== +value) s.p = -1;
            if (!["h", "m", "p", "reason", "expect", "patch", "approval", "message"].includes(group)) return;
            s[group] = +value;
            s.feedback = "";
            return;
        }
        switch (task) {
            case "probe":
                session.focus(".decision", true);
                s.evidence = true;
                break;
            case "build":
            case "edit":
                step(1);
                break;
            case "plan":
                step(0);
                break;
            case "run":
                s.approval = null;
                s.seen = 0;
                s.adopt = s.arch = null;
                s.log.push({
                    h: s.h,
                    m: s.m,
                    p: s.p,
                });
                s.done = s.ux = false;
                s.reason = -1;
                step(2);
                break;
            case "review":
            case "check": {
                const t = s.log.at(-1);
                s.h = t.h;
                s.evidence = true;
                s.m = t.m;
                s.p = t.p;
                step(task === "review" ? 3 : 2);
                break;
            }
            case "retry":
                if (s.h === d.cause) {
                    s.m = s.p = -1;
                    step(1);
                } else resetTrial();
                break;
            case "keep":
                s.feedback =
                    copy.rejected +
                    (results(s.log.at(-1).m).some((r) => r.reg) ? copy.regression : copy.unmet) +
                    copy.examine;

                break;
            case "confirm":
                if (baselinePassed(catalog, index, s)) {
                    s.done = true;
                    session.focus("#panel", true);
                } else {
                    s.feedback = workshopStories[index].reasons[s.reason];
                }
                break;
            case "plain":
            case "clear":
                s.ux = task === "clear";

                break;
            case "next":
                select(saved.findIndex((x) => !x.won));
                break;
            default:
                if (task) quest(task);
        }
    }
    return { session, modes };
}
