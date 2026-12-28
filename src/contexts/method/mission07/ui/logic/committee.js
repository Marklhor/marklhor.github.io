import { committeeCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { committeeText as copyText } from "../../domain/messages";
import {
    workload,
    AVAILABLE_HOURS,
    industrialOptions,
    acceptablePlan,
    planFeedbackText,
    decisionHistory,
    planOutcome
 } from "../../domain/rules";
import { closing } from "../../domain/presentation";
import { emitEvent, EVENT } from "../../domain/progress";
import { proposalText, planNames } from "../../domain/committee";
import { note, detail } from "../fragments/workshop";
import { dialogue } from "../../domain/cycles";
export function createCommittee(session) {
    function planCost() {
        return copyText.chargePrevue + workload(session.state.plan) + copyText.hSur + AVAILABLE_HOURS + " h";
    }

    function industrialPanel() {
        const options = industrialOptions.map(([id, text, cost]) => h("label", null, [h("input", {
            "type": "checkbox",
            "data-plan": id,
            checked: (session.state.plan.includes(id))
        }), h("span", null, [text, " ", h("small", null, [cost, " h"])])]));
        return h("section", {
            "class": "item"
        }, [h("small", null, [words.organiserLaSoiree]), h("h3", {
            "id": "scheduleTitle"
        }, [words.commentLimiterLeRetard]), h("p", null, [words.ilVousResteQuatreHeuresDe]), options, h(
            "strong", {
                "id": "planCost",
                "aria-live": "polite"
            }, [planCost()])]);
    }

    function presentProposal() {
        const answers = Object.fromEntries(closing.map(([key]) => [key, session.val(key)]));
        emitEvent(session.state, EVENT.PROPOSAL, {
            answers,
            plan: session.state.plan
        });
        session.state.proposal = session.state.events.at(-1);
        session.record(copyText.propositionInitiale, proposalText(session.state.proposal));
        session.draw();
        session.$("objections").focus();
        session.$("objections").scrollIntoView({
            block: "center"
        });
    }

    function objectionPanel() {
        if (!session.state.proposal) return note(
            copyText.temps1PreparezVotreAvisEtVotre
        );
        const first = session.state.proposal;
        const lines = closing.map(([key]) => h("p", {
            "class": "reaction"
        }, [dialogue(key, first.answers[key])]));
        return h("section", {
            "id": "objections",
            "tabindex": "-1"
        }, [h("small", null, [words.temps2DefendezVotreAvis]), detail(copyText.votrePropositionInitiale,
            proposalText(first)), lines, note(acceptablePlan(first.plan) ?
            copyText.vousAvezRepartiLesQuatreHeuresTenez :
            copyText.laProductionSouhaiteRevoirLePlanning + planFeedbackText(first.plan)), h("p", null, [
            words.vousPouvezConserverOuModifierVos
        ])]);
    }

    function finalAdvice() {
        const {
            initial,
            committee: current
        } = decisionHistory(session.state);
        const changed = closing.filter(([key]) => initial.answers[key] !== current.answers[key]).map(([key]) =>
            session.numberFor(7, key));
        if (planNames(initial.plan) !== planNames(current.plan)) changed.push("Q8.7");
        return [detail(copyText.propositionInitialeDuComite, proposalText(initial)), note(changed.length ?
            copyText.pointsRevises + changed.join(", ") : copyText.propositionMaintenueApresDiscussion), h("h3",
            null, [words.ceQueVousAviezAnnonceAux]), h("p", null, [proposalText(current)]), note(planOutcome(
            current.plan)), h("p", null, [words.votreJustification, ((session.state.reports[7].find(row => row
            .key ===
            "defence").chosen) ?? "")])];
    }
    return {
        planCost,
        industrialPanel,
        presentProposal,
        objectionPanel,
        finalAdvice
    };
}
