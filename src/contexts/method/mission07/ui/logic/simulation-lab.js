import { simulationLabCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { simulationLabText as copyText } from "../../domain/messages";
import { algorithmSteps, experimentText } from "../../domain/simulation-lab";
import { groupMessages, parseIds, simulate, matchesIds } from "../../domain/inquiry";
import { validPrediction } from "../../domain/quality";
import { qualityCopy } from "../../domain/quality-copy";
import { RULE_KEYS, valid } from "../../domain/specification";
import { explainMismatch } from "../../domain/audit-policy";
export function createSimulationLab(session) {
    function programView() {
        return [h("strong", null, [words.votreProgrammeEnClair]), h("ol", null, [algorithmSteps(session.state.answers)
            .map(s =>
                h("li", null, [s]))
        ])];
    }

    function predictionPanel() {
        return h("section", {
            "class": "item"
        }, [h("div", {
            "id": "program",
            "aria-live": "polite"
        }, [programView()]), h("label", {
            "class": "entry"
        }, [words.previsionAvecVotreProgrammeCombienDe, h("input", {
            "id": "forecast",
            "inputmode": "numeric",
            "type": "text",
            "maxlength": "2",
            readonly: (session.state.runs.length),
            "value": session.state.forecast ?? ""
        })]), h("label", {
            "class": "entry"
        }, [words.quelsNumerosPrevoyezVousDeLaisser, h("input", {
            "type": "text",
            "maxlength": "60",
            "id": "predictedIds",
            readonly: (session.state.runs.length),
            "value": ((session.state.predictedIds) ?? "")
        })]), h("p", null, [words.estimezLeResultatAvantLEssai])]);
    }

    function resetTrial() {
        session.state.runs = [];
        session.state.forecast = null;
        session.state.predictedIds = "";
        session.$("predictedIds").value = "";
        session.$("predictedIds").readOnly = false;
        session.$("forecast").readOnly = false;
        session.$("forecast").value = "";
        session.mountView(session.$("program"), programView());
        session.mountView(session.$("runResults"), session.runResults());
    }

    function saveExperiment(direction) {
        const n = groupMessages(session.auditRows()).length;
        const input = session.$("forecast");
        if (!/^\d+$/.test(input.value.trim()) || Number(input.value) > n) {
            session.barrier(copyText.indiquezUnePrevisionEntre0Et + n + copyText.avantDeLancerLeProgramme);
            input.focus();
            return false;
        }
        if (session.state.runs.includes(direction)) return true;
        const field = session.$("predictedIds");
        if (!validPrediction(field.value, Number(input.value), session.auditRows())) {
            session.barrier(qualityCopy.forecast);
            field.focus();
            return false;
        }
        session.state.predictedIds = parseIds(field.value).join(" ");
        field.readOnly = true;
        session.state.forecast = Number(input.value);
        input.readOnly = true;
        session.state.runs.push(direction);
        const rows = direction === "forward" ? session.auditRows() : [...session.auditRows()].reverse();
        const rule = Object.fromEntries(RULE_KEYS.map(key => [key, session.val(key)]));
        const result = simulate(rows, rule);
        const accepted = result.filter(([, v]) => v !== null && valid(v)).map(([id]) => id);
        const trial = {
            direction,
            rule,
            result,
            accepted,
            prediction: session.state.predictedIds,
            forecast: session.state.forecast
        };
        session.state.experiments.push(trial);
        if (direction === "forward") session.state.mismatch = explainMismatch(trial);
        session.record(copyText.simulation + (direction === "forward" ? copyText.ordreRecu : copyText.ordreInverse),
            experimentText(
                trial));
        return true;
    }

    function comparisonText() {
        if (!session.state.runs.includes("forward"))
            return copyText.lancezAussiLOrdreRecuPourComparer;
        const ids = simulate(session.auditRows(), session.state.answers).filter(([, v]) => v !== null && valid(v))
            .map(([id]) => id);
        return copyText.prevision + session.state.forecast + " · Observation · " + ids.length + " (" + (ids.join(
                ", ") ||
                copyText.aucunePiece) + "). " +
            (matchesIds(session.state.predictedIds, ids) ? copyText.lesNumerosCorrespondentAVotrePrevision : ids
                .length === session.state.forecast ?
                copyText.leTotalEstJusteMaisLesNumeros :
                copyText.votrePrevisionDiffereDuResultatQuelEffet);
    }
    return {
        programView,
        predictionPanel,
        resetTrial,
        saveExperiment,
        comparisonText
    };
}
