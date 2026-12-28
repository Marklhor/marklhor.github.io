import { h } from "vue";
import { investigationText as copyText } from "../../domain/messages";
import { FAULTS, REPAIRS, chain, checkpointsReady, retest } from "../../domain/rules";
import { button, note } from "../fragments/workshop";
import { mm } from "../../domain/domain";
import { table } from "../fragments/documents";
import { beginTrial, sameTrial } from "../../domain/awards";
import { emitEvent, EVENT } from "../../domain/progress";
import { BOUNDARY_CHECKS } from "../../domain/investigation";
export function createInvestigation(session) {
    function benchOutput() {
        if (!session.state.tested) return "";
        const rows = session.state.tested;
        return [table([copyText.brut, copyText.relu, copyText.etat], rows.map(r => [mm(r.raw), mm(r.result), r.ok ?
            copyText.fidele : copyText.ecart
        ])), note(rows.every(r => r.ok) ?
            copyText.lesTroisTracesConcordentSurLeBanc :
            copyText.hypotheseEcarteeComparezLesPointsDeControle), comparisonPanel()];
    }

    function runDiagnosis() {
        if (!checkpointsReady(session.state)) return session.barrier(
            copyText.relevezLesTroisValeursDeB17Avant, "diagnosis");
        if (session.val("diagnosis") === null || session.val("diagnosisMeaning") === null) return session.barrier(
            copyText.choisissezUneCauseEtUneCorrection, "diagnosis");
        beginTrial(session.state, session.val("diagnosis"), session.val("diagnosisMeaning"));
        session.state.tested = retest(session.state.fault, session.val("diagnosisMeaning"));
        const success = session.state.tested.every(r => r.ok);
        emitEvent(session.state, EVENT.RETEST, {
            success,
            identified: session.val("diagnosis") === session.state.fault,
            repair: session.val("diagnosisMeaning"),
            cause: session.val("diagnosis"),
            rows: session.state.tested
        });
        session.record(copyText.essaiB17, FAULTS[session.val("diagnosis")] + " · " + REPAIRS[session.val(
            "diagnosisMeaning")] + " · " + (success ? "3 traces fidèles" : copyText.perteReproduite));
        session.mountView(session.$("benchOutput"), benchOutput());
        session.updateQueue("diagnosis");
        session.updateQueue("diagnosisMeaning");
        session.refreshCycle();
    }

    function comparisonPanel() {
        if (!session.state.tested.every(r => r.ok) || session.val("diagnosis") !== session.state.fault) return "";
        if (!session.state.events.some(e => e.type === EVENT.COMPARISON && sameTrial(e, session.state))) {
            return [note(
                copyText.facultatifPourDemontrerLeCycleCompletComparez
            ), button("compareEdges", copyText.comparerAvantEtApres)];
        }
        const pairs = BOUNDARY_CHECKS.map(n => [mm(n), mm(chain(n, session.state.fault).at(-1)), mm(chain(n, session
            .state.fault, session.val("diagnosisMeaning")).at(-1))]);
        return [table([copyText.brut, copyText.avant, copyText.apres], pairs), h("div", {
            "id": "edgeQuiz"
        }, [session.edgeQuiz()])];
    }

    function compareEdges() {
        if (!session.state.tested?.every(r => r.ok) || session.val("diagnosis") !== session.state.fault) return;
        emitEvent(session.state, EVENT.COMPARISON, {
            fault: session.state.fault,
            inputs: BOUNDARY_CHECKS.slice()
        });
        session.record(copyText.contreEpreuveAuxLimites,
            copyText.comparaisonDeQuatreMesuresAvantEtApres);
        session.mountView(session.$("benchOutput"), benchOutput());
    }
    return {
        benchOutput,
        runDiagnosis,
        comparisonPanel,
        compareEdges
    };
}
