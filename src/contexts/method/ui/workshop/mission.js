import { missionCopy as copy } from "../../domain/mission.content";
import {
    expectedAction,
    isCorrect,
    docNames,
    evidenceFiles,
    viewed,
    duties,
    actionDeadlines,
    configured,
    hasValidProof,
    countCompletedActions,
    qualified,
    isReleaseApproved,
    candidates,
    completePlan,
    recordEvent,
    resetProof,
    revokeApproval,
    reopenDocument,
    actionCount,
    createCase,
    clauseCount,
} from "../../domain/mission";
import { h, reactive, ref } from "vue";
export function createMission(session, chooseClause = () => Math.floor(Math.random() * clauseCount)) {
    const limitReached = ref(false);
    const files9 = reactive([createCase(chooseClause()), createCase(chooseClause())]);
    const currentMission = () => files9[Number(session.challengeMode)];
    function chooseAction(a) {
        limitReached.value = false;
        const f = currentMission(),
            n = f.doc;
        if (pilotClick(f, a) || handleDocument(f, a) || planClick(f, a)) return;

        if (a.flow || a.fix || a.check || a.extra) {
            if (a.flow) f.relays[f.view[n]]++;
            if (a.fix) f.fixed = true;
            if (a.check) f.verified |= 1 << f.view[n];
            if (a.extra) f.extra = true;
            updateApproval("[data-flow],[data-fix],[data-check],[data-extra],.paper10");
            return;
        }
        if (a.why10 != null && f.reason !== +a.why10) {
            revokeApproval(f);
            f.reason = +a.why10;
        }
        if (a.doc10 != null) f.doc = +a.doc10;
        if (a.view10 != null) {
            f.view[n] = +a.view10;
            f.masks[n] |= 1 << f.view[n];
        }
        if (a.answer10 != null) {
            if (f.answers[n] === +a.answer10) return;
            if (f.answers[n] >= 0) reopenDocument(f, n);
            f.answers[n] = +a.answer10;
            f.tries++;
            f.decision = f.reason = f.release = -1;
        }
        if (a.next10) f.doc = docNames.findIndex((_, i) => !isCorrect(f, i));
        if (a.decision10 != null && f.decision !== +a.decision10) {
            revokeApproval(f);
            f.decision = +a.decision10;
            f.reason = f.release = -1;
        }
        if (a.why10 != null && qualified(f)) recordEvent(f, 18, f.path);
        f.done = isReleaseApproved(f);
        if (a.again10) {
            if (!confirm(copy.restart)) return;
            files9[Number(session.challengeMode)] = createCase(1 - f.path);
        }
        if (a.next10 || a.doc10 != null || a.again10) session.focus("#docTitle", true);
        else if (a.answer10 != null || a.decision10 != null || a.why10 != null)
            session.focus("#feedback10", true);
    }
    function updateApproval(selector, scroll = false) {
        const f = currentMission();
        f.done = isReleaseApproved(f);
        session.focus(selector, scroll);
    }

    function changeField(e) {
        const b = e.target;
        if (b.dataset.entry != null) {
            currentMission().pilot.fields[+b.dataset.entry] = +b.value;
            updateApproval('[data-entry="' + b.dataset.entry + '"]');

            return;
        }
        if (b.dataset.time) {
            const f = currentMission();
            f[b.dataset.time] = +b.value;
            if (f.answers[2] >= 0 && !viewed(f)) {
                reopenDocument(f, 2);
                f.answers[2] = -1;
            }
            updateApproval('[data-time="' + b.dataset.time + '"]');

            return;
        }
        if (b.dataset.field == null) return;
        const f = currentMission(),
            k = +b.dataset.field;
        if (f.actions[f.active][k] === +b.value) return;
        const i = f.active,
            v = +b.value;
        if (hasValidProof(f, i) && v >= 0) {
            f.pending = [i, k, v];
            updateApproval("#action11", true);

            return;
        }
        f.pending = [];
        if (k === 0) f.delegates[i] = -1;
        if (k === 1) f.early[i] = -1;
        f.actions[i][k] = v;
        resetProof(f, i);
        updateApproval('[data-field="' + k + '"]');
    }

    function planClick(f, a) {
        if (a.impact != null) {
            const [i, k, v] = f.pending;
            if (+a.impact && hasValidProof(f, i)) {
                if (k === 0) f.delegates[i] = v;
                if (k === 1) f.early[i] = v;
                f.actions[i][k] = v;
                if (k === 2) resetProof(f, i);
                else recordEvent(f, k === 0 ? 23 : 27, i);
            }
            f.pending = [];
            updateApproval("#action11", true);
            return true;
        }
        if (a.book) {
            session.openBook();
            return true;
        }
        if (a.task != null) {
            f.pending = [];
            f.active = +a.task;
            f.comment = 0;
            updateApproval("#action11", true);
            return true;
        }
        if (a.proof != null) {
            const i = f.active;
            f.comment = 0;
            if (i === 3 && !f.repeat) {
                if (+a.proof) f.comment = 1;
                else {
                    f.investigate = true;
                    recordEvent(f, 2);
                }
            } else if (+a.proof) {
                recordEvent(f, 0, i);
                f.actions[i][3] = 1;
                f.reopened = f.reopened.filter((n) => n !== i);
            } else {
                f.comment = 2;
                recordEvent(f, 16);
            }
            updateApproval(countCompletedActions(f) === actionCount ? ".release11" : "#action11", true);
            return true;
        }
        if (a.release != null) {
            f.release = +a.release;
            recordEvent(f, f.release === 1 ? 4 : 16);
            updateApproval(f.done ? "#month12" : ".release11", true);
            return true;
        }
        return false;
    }

    const renderChoices = (key, values, selected) =>
        h(
            "div",
            {
                class: "options9",
            },
            [
                values.map((v, i) =>
                    h(
                        "button",
                        {
                            onClick: () => chooseAction({ [key]: String(i) }),
                            ["data-" + key]: i,
                            "aria-pressed": selected === i,
                        },
                        [v],
                    ),
                ),
            ],
        );

    function handleDocument(f, a) {
        let selector = "#action11";
        if (a.pick != null) {
            const i = +a.pick;
            if (f.picks.includes(i)) f.picks = f.picks.filter((n) => n !== i);
            else if (session.challengeMode || f.picks.length < actionCount) f.picks.push(i);
            else {
                limitReached.value = true;
                return true;
            }
            f.audit = false;
            selector = '[data-pick="' + i + '"]';
        } else if (a.build) {
            f.audit = true;
            f.built = completePlan(f.picks);
            recordEvent(f, f.built ? 17 : 12);
            selector = f.built ? "#docTitle" : "[data-build]";
        } else if (a.editplan) {
            f.built = false;
            f.audit = false;
            selector = "#docTitle";
        } else if (a.log13 != null) {
            f.clue = 1 + +a.log13;
            f.clues |= 1 << +a.log13;
            selector = '[data-log13="' + a.log13 + '"]';
        } else if (a.cause != null) {
            f.cause = +a.cause;
            if (f.cause !== 1) recordEvent(f, 13);
            selector = '[data-cause="' + a.cause + '"]';
        } else if (a.retest) {
            f.repeat = true;
            f.comment = 3;
            recordEvent(f, 3);
        } else {
            const key = Object.keys(a).find((k) => k.startsWith("layer"));
            if (!key) return false;
            f.layers[+key.slice(-1)] = +a[key];
            selector = "[data-" + key + '="' + a[key] + '"]';
        }
        updateApproval(selector, true);
        return true;
    }

    const pilotClick = session.InterventionController.handle;
    const equipmentNumbers = copy.equipmentNumbers;

    const pilotButton = (key, label, locked = false) =>
        h(
            "button",
            {
                onClick: () => chooseAction({ act13: String(key) }),
                class: "primary",
                "data-act13": key,
                disabled: locked,
            },
            [label],
        );

    function renderOriginalForm(a) {
        return h(
            "div",
            {
                class: "panel13",
            },
            [
                h("small", null, [copy.form, a.unit ? "B" : "A"]),
                h("h4", null, [copy.expected, equipmentNumbers[a.unit + 1]]),
                copy.fields.map((l, i) => {
                    const value = a.fields[i];
                    return h("label", null, [
                        l,
                        h("select", { onChange: changeField, "data-entry": i }, [
                            equipmentNumbers.map((x, j) =>
                                h(
                                    "option",
                                    {
                                        value: j,
                                        selected: j === value,
                                    },
                                    [x],
                                ),
                            ),
                        ]),
                    ]);
                }),
            ],
        );
    }

    const interviewQuestions = copy.interviewQuestions;
    const followUpTopics = copy.followUpTopics;
    const needOptions = copy.needOptions;
    const acceptanceOptions = copy.acceptanceOptions;
    const pilotMessages = copy.pilotMessages;

    function renderChecklist(key, items, mask) {
        return h(
            "div",
            {
                class: "pick12",
            },
            [
                items.map((v, i) =>
                    h(
                        "button",
                        {
                            onClick: () => chooseAction({ [key]: String(i) }),
                            ["data-" + key]: i,
                            "aria-pressed": !!(mask & (1 << i)),
                        },
                        [mask & (1 << i) ? "✓ " : "", v],
                    ),
                ),
            ],
        );
    }

    return {
        chooseAction,
        changeField,
        files9,
        currentMission,
        limitReached,
        expectedAction,
        isCorrect,
        docNames,
        evidenceFiles,
        viewed,
        duties,
        actionDeadlines,
        configured,
        hasValidProof,
        countCompletedActions,
        qualified,
        isReleaseApproved,
        updateApproval,
        candidates,
        renderChoices,
        recordEvent,
        pilotButton,
        renderOriginalForm,
        interviewQuestions,
        followUpTopics,
        needOptions,
        acceptanceOptions,
        pilotMessages,
        renderChecklist,
    };
}
