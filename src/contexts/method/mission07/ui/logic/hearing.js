import { hearingCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { hearingText as copyText } from "../../domain/messages";
import { table } from "../fragments/documents";
import { tiedRisks } from "../../domain/assessment";
import { note } from "../fragments/workshop";
import { mm } from "../../domain/domain";
import { DIAMETER, RULE_KEYS, ruleParts, PROBES, PROBE_KEYS, PROBE_TASKS, SAFE_RULE, valid, probeAnswer } from "../../domain/specification";
import {
    transferKeys,
    simulate,
    proofComplete,
    caseAnswers,
    groupMessages,
    defenceFor,
    ID_FIELDS,
    matchesIds
 } from "../../domain/inquiry";
import { acceptablePlan, planOutcome } from "../../domain/rules";
export function createHearing(session) {
    function compareRisks() {
        return h("section", {
            "class": "item"
        }, [h("small", null, [words.deuxRisquesADepartager]), h("p", null, [words.vousNePouvezLancerQuUne]),
            table([copyText.incident, "G", "F", "D"], tiedRisks), session.questionView("tie")
        ]);
    }

    function hearingChallenge() {
        if (!session.state.proposal) return "";
        return [h("section", {
            "class": "item"
        }, [h("small", null, [words.unSecondClientAvanceSaLivraison]), h("p", null, [words
            .laProductionVousAppelleSiNous
        ]), h("p", null, [words.lesDeuxClientsPeuventNegocierLe]), session.ask("defence", copyText
            .quelleActiviteMaintenezVousCeSoir, [
                copyText.laProductionDeLAutreSerieAutorisee,
                copyText.laPreparationDuPosteAVide,
                copyText.uneHeureSurChaqueTache
            ])]), session.defenceView(), investigationView()];
    }

    function idField(key, title) {
        return h("label", {
            "class": "entry"
        }, [title, h("input", {
            "type": "text",
            "name": key,
            "maxlength": "60",
            "autocomplete": "off",
            "spellcheck": "false",
            "placeholder": "Exemple  F01 F02",
            "value": ((session.val(key)) ?? "")
        })]);
    }

    function investigationView() {
        return h("section", {
            "class": "item"
        }, [h("small", null, [words.derniereEpreuveLaConnexionRevient]), h("h3", null, [words
            .peutOnFaireConfianceAuFichier
        ]), h("p", null, [words.surUneAutreLigneChaquePiece]), h("p", null, [words
            .pourCetExerciceUnePiecePeut, mm(DIAMETER
                .min), words.et, mm(DIAMETER.max), words.mmInclusAucunControleNeDoit
        ]), table([copyText.controle, copyText.diametreEnMm], session.auditRows().map(([id, n]) => [id, mm(
            n)])), h("p", null, [words.entrezChaqueNumeroUneSeuleFois]), idField("duplicateIds", copyText
            .quelsNumerosApparaissentPlusieursFoisMemeSi), idField("conflictIds", copyText
            .pourQuelsNumerosLesMesuresSeContredisent), idField("releasedIds", copyText
            .quellesPiecesAutorisezVousASortir), h("h3", null, [words.construisezVotreRegleDeControle]), h(
            "p", null, [words.choisissezLesTroisInstructionsDuProgramme]), RULE_KEYS.map(key => session
            .menu(key, ruleParts[key].title, ruleParts[key].options)), session.predictionPanel(), h("div", {
            "class": "row"
        }, [h("button", {
            "type": "button",
            "data-run": "forward"
        }, [words.simulerDansLOrdreRecu]), h("button", {
            "type": "button",
            "data-run": "reverse"
        }, [words.inverserEtSimuler])]), h("div", {
            "id": "runResults",
            "aria-live": "polite"
        }, [runResults()]), session.questionView("order"), session.questionView("isolate"), note(copyText
            .vousPouvezExperimenterLibrementMaitriseRecompenseLes +
            transferKeys.length + copyText.reponsesJustesDesLaPremiereValidationDe), h("h3", null, [words
            .aVousDeTrancherSansLe
        ]), h("p", null, [words.unCollegueVousConfieTroisAutres]), table([copyText.piece, copyText.message1,
            copyText.message2
        ], PROBES[session.state.caseIndex].map(([id, a, b]) => [id, mm(a),
            mm(b)
        ])), PROBE_KEYS.map(key => idField(key, PROBE_TASKS[key].title))]);
    }

    function runResults() {
        if (!session.state.runs.length) return note(
            copyText.choisissezUneRegleEtEssayezLaDans
        );
        const [normal, reverse] = [session.auditRows(), [...session.auditRows()].reverse()].map(rows => simulate(rows,
            session.state.answers));
        const cell = ([, n, status, count], key) => !session.state.runs.includes(key) ? copyText.aTester : (n === null ?
            "" : mm(n) + " ") + status + (count > 1 ? " × " + count : "");
        const counted = normal.reduce((sum, row) => sum + row[3], 0);
        return [note(session.comparisonText()), session.mismatchPanel(), note(copyText.votreProgrammeCompte + counted +
            copyText.controlesPour + normal.length + copyText.numerosDistincts), table(["N°", copyText
            .ordreRecu,
            copyText.ordreInverse
        ], normal.map((r, i) => [r[0], cell(r, "forward"), cell(reverse[i], "reverse")])), note(proofComplete(
                session.state) ?
            copyText.comparezLesDeuxColonnesAVosReponses :
            copyText.ilResteATesterLAutreSens)];
    }

    function runInquiry(direction) {
        const missing = RULE_KEYS.find(k => session.val(k) === null);
        if (missing) return session.barrier(copyText.completezLaRegleDuProgrammeAvantL, missing);
        if (!session.saveExperiment(direction)) return;
        session.refreshRules();
        session.mountView(session.$("runResults"), runResults());
    }

    function assessHearing(check) {
        if (!session.state.proposal) return;
        const ids = caseAnswers(session.auditRows());
        const details = groupMessages(session.auditRows()).map(([id, v]) => id + " (" + v.map(mm).join(" / ") + ")")
            .join(" · ");
        check("defence", acceptablePlan(session.state.plan) && session.val("defence") === defenceFor(session.state
                .plan),
            acceptablePlan(session.state.plan) ? planOutcome(session.state.plan) :
            copyText.corrigezLePlanningAvantDeDefendreVotre);
        const reasons = [
            copyText.regroupezLesMessagesParNumeroAvantDe + details + ".",
            copyText.unRenvoiIdentiqueNeCreePasDe +
            details + ".",
            copyText.gardezSeulementLesPiecesSansContradictionEt + simulate(
                session.auditRows(), SAFE_RULE).map(([id, , status]) => id + " · " + status).join(", ") + "."
        ];
        ID_FIELDS.forEach((key, i) => check(key, matchesIds(session.val(key), ids[i]), reasons[i]));
        for (const key of RULE_KEYS) check(key, session.val(key) === SAFE_RULE[key], ruleParts[key].why);
        session.assessQuestion("order", check);
        const explanation = PROBES[session.state.caseIndex].map(([id, a, b]) => id + " · " + (a !== b ?
            copyText.lesDeuxValeursDifferentMemeSiLes : valid(a) ?
            copyText.lesDeuxValeursConcordentEtRespectentLes :
            copyText.lesDeuxValeursConcordentMaisDepassentLes)).join(". ");
        for (const key of PROBE_KEYS) check(key, matchesIds(session.val(key), probeAnswer(session.state.caseIndex,
            key)), explanation + ".");
        session.assessQuestion("isolate", check);
    }
    return {
        compareRisks,
        hearingChallenge,
        idField,
        investigationView,
        runResults,
        runInquiry,
        assessHearing
    };
}
