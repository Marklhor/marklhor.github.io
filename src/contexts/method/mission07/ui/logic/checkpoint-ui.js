import { checkpointUiCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { checkpointUiText as copyText } from "../../domain/messages";
import { recordReview } from "../../domain/progress";
import {
    CHECK_IDS,
    DELAYS,
    SHIFT_HOURS,
    committeeTargets,
    evaluation,
    costMatches,
    averageMatches,
    moneyMatches,
    alternativeCost
 } from "../../domain/audit-policy";
import { technicianBrief } from "../../domain/decision-copy";
import { table } from "../fragments/documents";
import { qualitySelect } from "../fragments/quality-ui";
import { feedbackText, revisionCopy } from "../../domain/quality-copy";
import { choiceChecks, selectedCheck } from "../../domain/checkpoint-ui";
import { mm } from "../../domain/domain";
import { button, note } from "../fragments/workshop";
import { RULE_KEYS } from "../../domain/specification";
export function createCheckpointUi(session) {
    function assessCheckpoint(name, rows, output, final = false) {
        const issue = rows.find(row => !row.ok);
        recordReview(session.state, rows, false, final ? null : name);
        session.record(name, rows.map(r => CHECK_IDS[r.key] + " · " + r.chosen + " · " + (r.ok ? copyText.valide :
            copyText.aRevoir)).join(" / "));
        if (issue) {
            showHint(output, CHECK_IDS[issue.key] + " · " + issue.why);
            return false;
        }
        return true;
    }

    function showHint(id, message) {
        const el = session.$(id);
        el.textContent = message;
        el.tabIndex = -1;
        el.focus();
    }

    function costPanelView() {
        const rows = Object.values(DELAYS).map(({
            hourly,
            margin
        }, i) => [i + 1, margin.toLocaleString("fr-FR") + " h", hourly + " €"]);
        return [h("h3", null, [words.lePrixDuRetard]), h("p", null, [words.leClientToucheAttendra, SHIFT_HOURS, words
                .heuresDePlusSeuleLaDuree
            ]), h("p", null, [technicianBrief()]), table([copyText.client, copyText.marge, copyText.parHeure],
            rows), session.moneyField("cost", "delayCost",
                copyText.quelEstLeCoutDirectDuRetard), qualitySelect("trade", session.state.argument?.trade),
            session.moneyField("average", "averageCost",
                copyText.surDeNombreuxProjetsSemblablesCombienCouterait
            ), session.moneyField("other", "alternativeCost",
                copyText.quelSeraitLeCoutMoyenDeL), h("p", {
                "id": "costHint",
                "role": "status"
            })
        ];
    }

    function validateArgument() {
        const choice = session.selectionFor(["risk", "promise", "trade"]);
        choice.cost = session.$("delayCost").value.trim();
        choice.average = session.$("averageCost").value.trim();
        choice.other = session.$("alternativeCost").value.trim();
        session.state.argument = choice;
        if (Object.values(choice).some(v => !v)) {
            showHint("costHint", feedbackText.missing);
            return false
        }
        const rows = choiceChecks(choice, committeeTargets(session.state.plan));
        rows.push(evaluation("cost", choice.cost + " €", costMatches(session.state.plan, choice.cost), feedbackText
            .cost));
        rows.push(evaluation("average", choice.average + " €", averageMatches(session.state.plan, choice.average),
            feedbackText.average));
        rows.push(evaluation("other", choice.other + " €", moneyMatches(choice.other, alternativeCost(session.state
            .plan)), revisionCopy.alternative));
        const ok = assessCheckpoint(copyText.comiteEngagements, rows, "costHint");
        if (ok) session.$("costHint").textContent = "";
        return ok;
    }

    function mismatchPanel() {
        const task = session.state.mismatch;
        if (!task) return "";
        const messages = session.auditRows().filter(([id]) => id === task.id).map(([, n]) => mm(n)).join(" / ");
        return h("section", {
            "class": "item"
        }, [h("h3", null, [words.pourquoiCetEcartPour, ((task.id) ?? ""), " ?"]), h("p", null, [words
            .mesuresRecuesEnMm, messages, words.votrePrevisionEtLaDecisionDu
        ]), qualitySelect("reasoning"), button("explain", copyText.verifierMonExplication), h("p", {
            "id": "reasonHint",
            "role": "status"
        })]);
    }

    function explainTrial() {
        if (!session.state.mismatch) return;
        const choice = session.$("qc-reasoning").value;
        if (!choice) return showHint("reasonHint", feedbackText.missing);
        const row = selectedCheck("reasoning", choice, session.state.mismatch.reason);
        row.chosen = session.state.mismatch.id + " · " + row.chosen;
        if (!assessCheckpoint(copyText.prevision, [row], "reasonHint")) return;
        session.state.mismatch = null;
        refreshRules();
        session.mountView(session.$("runResults"), [session.runResults(), note(feedbackText.observe)]);
    }

    function refreshRules() {
        for (const key of RULE_KEYS) {
            const field = session.host.querySelector('select[name="' + key + '"]');
            if (field) field.disabled = !!session.state.mismatch;
        }
    }
    return {
        assessCheckpoint,
        showHint,
        costPanelView,
        validateArgument,
        mismatchPanel,
        explainTrial,
        refreshRules
    };
}
