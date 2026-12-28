import ReceptionCommittee from "../steps/ReceptionCommittee.vue";
import { presentationCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { orderedList } from "../fragments/workshop";
import { presentationText as copyText } from "../../domain/messages";
import { note } from "../fragments/workshop";
import { closing } from "../../domain/presentation";
import { story } from "../fragments/explanations";
import { delayComparison } from "../../domain/decision-copy";
import { decisionHistory } from "../../domain/rules";
import { riskConclusion, thresholdExplanation, routeConclusion } from "../../domain/quality-copy";
import { EVENT } from "../../domain/progress";
import { CHECK_IDS } from "../../domain/audit-policy";
export function createPresentation(session) {
    function additionalQuestions() {
        if (session.state.step === 5) return null;
        const test = session.transferCase();
        const practice = test ?
            h("section", {
                "class": "item"
            }, [h("small", null, [words.verificationComplementaireHorsScorePrincipal]), session.field(
                test.key, test.title), session.ask(test.key + copyText.meaning, test.prompt, test.options)]) :
            "";
        if (session.state.step !== 7 || !session.state.finalReady) return practice;
        return [practice, h(ReceptionCommittee, { session })];
    }

    function briefing() {
        const selections = closing.map(([key, , options]) => options[session.val(key)]).filter(Boolean);
        return selections.length ? [h("h3", null, [words.votreAvisAuComite]), h("ol", null, [selections.map(text => h(
            "li", null, [text]))])] : "";
    }

    function debrief() {
        const {
            core,
            critical,
            extra,
            groups,
            strength,
            next
        } = session.learningReport(session.state);
        const labels = [copyText.reussiesAuPremierPassage, copyText.corrigeesParVous, copyText.corrigeesAvecDeLAide];
        const detailRows = groups.map((items, i) => h("details", null, [h("summary", null, [labels[i], " · ", items
            .length
        ]), h("p", null, [items.map(r => session.numberFor(r.step, r.key)).join(", ") || copyText
            .aucune])]));
        const tests = new Set(extra.map(row => row.step));
        const passed = [...tests].filter(step => extra.filter(row => row.step === step).every(row => row.ok));
        return [story(session.state), session.finalAdvice(), orderedList(delayComparison(decisionHistory(session
                .state).committee.plan)), note(riskConclusion(session.state)), note(thresholdExplanation(session
                .state)), note(routeConclusion(session.state)), h("h3", null, [words.controlesComplementaires]),
            orderedList(session.state.events.filter(e => e.type === EVENT
                .DECISION).flatMap(e => e.responses.filter(r => CHECK_IDS[r.key]).map(r => CHECK_IDS[r.key] +
                " · " + (r.ok ? copyText.valide : copyText.aRevoir) + " · " + r.chosen))), h("h3", null, [words
                .votreParcours, core.length, words.questionsPrincipales
            ]), note(critical.filter(r => !session.state.missed.has(r.key)).length +
                copyText.decisionsOuPreuvesCritiquesSur + critical.length +
                copyText.reussiesDesLaPremiereEvaluationBlocagesJustifies + session.state.holds.length + "."),
            detailRows, session.skillsView(session.state), note(tests.size ?
                copyText.exercicesComplementairesReussis + passed.length + " sur " + tests.size +
                ". Analyse et interprétation sont évaluées ensemble, à part." :
                copyText.aucunExerciceComplementaireDemande), h("h3", null, [words.votrePointFort]), h("p", null, [
                strength
            ]), h("h3", null, [words.pourVotreProchaineMission]), h("p", null, [next])
        ];
    }
    return {
        additionalQuestions,
        briefing,
        debrief
    };
}
