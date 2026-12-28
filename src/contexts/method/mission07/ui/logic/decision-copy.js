import { h } from "vue";
import { decisionCopyText as copyText } from "../../domain/messages";
import { CHECK_IDS } from "../../domain/audit-policy";
import { resultLabels } from "../../domain/decision-copy";
import { resultCounts, supplementaryResults } from "../../domain/indicators";
import { activityLabel } from "../../domain/progress";
export function createDecisionCopy(session) {
    function moneyField(key, id, title) {
        return h("label", {
            "class": "entry"
        }, [CHECK_IDS[key], " · ", title, h("input", {
            "id": id,
            "type": "text",
            "inputmode": "numeric",
            "maxlength": "6",
            "value": ((session.state.argument?.[key]) ?? "")
        })]);
    }

    function criticalResults(game) {
        return resultLabels(copyText.decisionsCritiques, resultCounts(game, session.learningReport(game).critical));
    }

    function scoreGroups(game) {
        return [criticalResults(game), resultLabels(copyText.controlesComplementaires, supplementaryResults(game))];
    }

    function assessmentSummary(game) {
        const {
            core,
            extra
        } = session.learningReport(game);
        const tally = rows => rows.filter(r => r.ok).length + "/" + rows.length;
        return [copyText.questionsPrincipales + tally(core), ...scoreGroups(game).map(group => group.map(([name, n]) =>
                name + " · " + n).join(" / ")),
            ...(extra.length ? [copyText.exercicesApresUneAide + tally(extra)] : []), activityLabel(game)
        ];
    }
    return {
        moneyField,
        criticalResults,
        scoreGroups,
        assessmentSummary
    };
}
