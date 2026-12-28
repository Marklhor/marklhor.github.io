import { revisionCopy, riskTask, expenseCopy, qualityFields } from "../domain/quality-copy";
import { revisedOptions, evaluation, moneyMatches, breakEvenPercent, TIE_REASONS, justifiedTie, affordablePlans, TECHNICIAN } from "../domain/audit-policy";
import { emitEvent, EVENT } from "../domain/progress";

export function reviewPlanning({price,answer,threshold,tiePlan,tieReason,maximum,budget}) {
    if (![price,answer,threshold,tiePlan,tieReason,maximum,budget].every(Boolean)) return null;
    const {estimates,choices} = revisedOptions();
    const choice = (key,id,ok) => evaluation(key,qualityFields[key][1][id],ok,qualityFields[key][2]);
    return [
        evaluation("revised",price+" €",moneyMatches(price,estimates.client1.average),revisionCopy.revised),
        choice("revisionPlan",answer,choices.includes(answer)),
        evaluation("breakEven",threshold+" %",moneyMatches(threshold,breakEvenPercent()),riskTask.hint),
        choice("tiePlan",tiePlan,Object.hasOwn(TIE_REASONS,tiePlan)),
        choice("tieReason",tieReason,justifiedTie(tiePlan,tieReason)),
        choice("budgetPlan",budget,affordablePlans().includes(budget)),
        evaluation("maximum",maximum+" €",moneyMatches(maximum,estimates.client1.worst),expenseCopy.hint),
    ];
}

export function confirmPlanning(state,input) {
    if(!reviewPlanning(input)?.every(row=>row.ok)) return false;
    const plan = ["files","notify",input.answer==="client2"?"prep":"roster"];
    emitEvent(state,EVENT.REASSESS,{plan,probability:TECHNICIAN.revisedProbability,estimates:revisedOptions().estimates});
    return true;
}
