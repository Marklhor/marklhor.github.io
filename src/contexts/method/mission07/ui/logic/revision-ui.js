import { revisionUiText as copyText } from "../../domain/messages";
import { feedbackText, riskConclusion } from "../../domain/quality-copy";
import { delayComparison } from "../../domain/decision-copy";
import { decisionHistory } from "../../domain/rules";
import { reviewPlanning, confirmPlanning } from "../../application/reviewPlanning";
import { h } from "vue";
import CommitteeReview from "../CommitteeReview.vue";

export function createRevisionUi(session) {
    function showChallenge(view, props) {
        session.show(session.$("game"), h("section", {
            class: "item",
            id: "challenge",
            tabindex: -1
        }, [h(view, props)]));
        session.$("phases").querySelectorAll("button").forEach(button => button.disabled = true);
        session.$("challenge").focus();
        session.$("challenge").scrollIntoView({
            block: "start"
        });
    }

    function openRiskReview() {
        showChallenge(CommitteeReview, {
            comparison: delayComparison(decisionHistory(session.state).committee.plan),
            onConfirm: reviseDecision,
        });
    }


    function reviseDecision(input) {
        const results = reviewPlanning(input);
        if (!results) return session.showHint("revisedHint", feedbackText.missing);
        if (!session.assessCheckpoint(copyText.j37NouvelArbitrage, results, "revisedHint")) return;
        if (!confirmPlanning(session.state, input)) return;
        session.record(copyText.j37EngagementConfirme, riskConclusion(session.state));
        session.openFollowUp();
    }
    return {
        showChallenge,
        openRiskReview
    };
}
