import UpdateReview from "../UpdateReview.vue";
import { updateCopy } from "../../domain/update.content";
import { riskConclusion, feedbackText, qualityCopy } from "../../domain/quality-copy";
import { compareVersion, followUp, hasReferenceLoss, pairedReadings, consistentProof, interpretRoutes } from "../../domain/quality";
import { rowText, pairText } from "../../domain/report-model";
import { expectedDecision, correctFiles, evaluation, reception, differences } from "../../domain/audit-policy";
import { selectedCheck, choiceChecks } from "../../domain/checkpoint-ui";
import { updateImpact } from "../../domain/indicators";
import { emitEvent, EVENT } from "../../domain/progress";
import { closedControl } from "../../domain/acceptance";

const {log} = updateCopy;

export function createFollowUp(session) {
    function display(step,focusId) {
        const {batch,pairs} = session.state;
        session.showChallenge(UpdateReview, {
            step, rows:batch, pairs, conclusion:riskConclusion(session.state),
            differences:batch ? differences(batch).map(rowText) : [],
            onStart:replayReference, onReview:completeUpdate, onTest:runPairs,
            onInterpret:interpretPairs, onReopen:reopenCase,
        });
        if(focusId) session.$(focusId).focus();
    }

    function openFollowUp() {
        session.state.batch=null;
        display("intro");
    }

    function replayReference() {
        const state=session.state;
        state.pairs=null;
        state.batch=compareVersion(state.caseIndex,followUp);
        session.record(log.reference,state.batch.slice(0,followUp.length).map(rowText).join(" / "));
        display("review","refTitle");
    }

    function completeUpdate({changes,decision}) {
        if(!changes||!decision) return session.showHint("updateHint",feedbackText.missing);
        const expected=expectedDecision(session.state.batch);
        if(expected==="incomplete") return display("incomplete");
        const rows=[
            evaluation("files45",changes,correctFiles(session.state.batch,changes),feedbackText.files45),
            {...selectedCheck("update",decision,expected,feedbackText[expected]),impact:updateImpact(decision)},
        ];
        if(session.assessCheckpoint(log.review,rows,"updateHint")) display("method","qc-method");
    }

    function runPairs(method) {
        if(!method) return session.showHint("methodHint",feedbackText.missing);
        if(!session.assessCheckpoint(log.method,[selectedCheck("method",method,"paired")],"methodHint")) return;
        const state=session.state;
        state.pairs=pairedReadings(state.caseIndex);
        if(!consistentProof(state.batch,state.pairs)) return display("incomplete");
        session.record(log.pair,state.pairs.map(pairText).join(" · "));
        display("pairs","qc-routes");
    }

    function interpretPairs(answer) {
        const {batch,pairs}=session.state;
        const expected=reception(batch,pairs);
        if(expected==="incomplete") return display("incomplete");
        if(!answer) return session.showHint("pairHint",feedbackText.missing);
        const row=selectedCheck("routes",answer,interpretRoutes(pairs));
        if(!session.assessCheckpoint(log.conclusion,[row],"pairHint",expected==="approve")) return;
        if(hasReferenceLoss(batch)) emitEvent(session.state,EVENT.REGRESSION,{
            source:"reference",ids:differences(batch).filter(r=>r.kind==="reference").map(r=>r.id),
        });
        if(expected==="approve") return finishMission(qualityCopy.faithful);
        display("plan","nextTitle");
    }

    function reopenCase({nextAction,repeat}) {
        if(!nextAction||!repeat) return session.showHint("reopenHint",feedbackText.missing);
        const rows=choiceChecks({nextAction,repeat},{nextAction:"evidence",repeat:"replay"});
        if(session.assessCheckpoint(log.reopen,rows,"reopenHint")) session.openReturn();
    }

    function finishMission(result) {
        const state=session.state;
        if(!closedControl(state)) return display("incomplete");
        state.followUp=true;
        state.updateResult=result;
        session.record(log.finish,result);
        state.won=true;
        state.step=session.steps.length;
        session.draw();
        session.celebrate();
    }
    return {openFollowUp,finishMission};
}
