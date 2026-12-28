import { returnUiText as copyText } from "../../domain/messages";
import SupplierReturn from "../SupplierReturn.vue";
import { qualityCopy, returnCopy, feedbackText, qualityFields } from "../../domain/quality-copy";
import { RETURN_KEYS, returnTrial, returnChecks, returnVerified } from "../../domain/acceptance";
import { evaluation } from "../../domain/audit-policy";
import { updateImpact } from "../../domain/indicators";
import { emitEvent, EVENT } from "../../domain/progress";

export function createReturnUi(session) {
    function openReturn() {
        session.record("J+45 · Reprise", qualityCopy.changed);
        showReturn();
    }

    function showReturn(trial = null, refusal = null) {
        session.showChallenge(SupplierReturn, {
            final: !!session.state.refusal,
            trial, refusal,
            onRun: runReturn,
            onNext: () => showReturn(),
            onConfirm: answer => checkReturn({...answer}),
        });
    }

    function runReturn() {
        session.state.recheck = returnTrial(session.state.refusal ? "exact" : session.state.returnScenario);
        showReturn(session.state.recheck);
        session.$("returnPanel").focus();
        session.$("returnPanel").scrollIntoView({block:"start"});
    }

    function checkReturn(answer) {
        const [parts,changes,decision] = session.state.refusal ? RETURN_KEYS.final : RETURN_KEYS.initial;
        if (!Object.values(answer).every(Boolean)) return session.showHint("returnHint", feedbackText.missing);
        const checks = returnChecks(session.state.recheck, answer);
        if (!checks) {
            showReturn();
            session.record(returnCopy.failed,returnCopy.repeat);
            return;
        }
        const rows = [evaluation(parts, answer.parts, checks.parts, returnCopy.hint),
            evaluation(changes, answer.changes, checks.changes, returnCopy.changeHint),
            {
                ...evaluation(decision, qualityFields[decision][1][answer.decision], checks.decision,
                    qualityFields[decision][2]),
                impact: updateImpact(answer.decision)
            }
        ];
        const day = session.state.refusal ? "J+59" : "J+52";
        if (!session.assessCheckpoint(day + copyText.verification, rows, "returnHint", returnVerified(session.state
                .recheck))) return;
        if (!returnVerified(session.state.recheck)) return requestRepair(answer);
        session.state.returnAnswer = answer;
        session.finishMission(day + " · " + returnCopy.success);
    }

    function requestRepair(answer) {
        session.state.refusal = {
            trial: session.state.recheck,
            answer,
            scenario: session.state.returnScenario
        };
        const reason = returnCopy[session.state.returnScenario];
        if (session.state.returnScenario === "regression") emitEvent(session.state, EVENT.REGRESSION, {
            source: "return"
        });
        session.record("J+52 · Refus", reason);
        showReturn(null,session.state.returnScenario);
    }
    return { openReturn };
}
