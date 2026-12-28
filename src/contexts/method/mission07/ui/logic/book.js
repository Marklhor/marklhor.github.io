import { bookText as copyText } from "../../domain/messages";
import {
    safe
} from "../fragments/workshop";
import {
    questionBank
} from "../../domain/catalogue";
import {
    PROBE_TASKS,
    ruleParts,
    edge
} from "../../domain/specification";
import {
    names,
    mm
} from "../../domain/domain";
import {
    rowText,
    pairText,
    outcomeSummary
} from "../../domain/report-model";
import {
    awardsFor
} from "../../domain/awards";
import {
    personalReview,
    returnEvidence
} from "../../domain/decision-copy";
import {
    observedRate,
    decisionHistory
} from "../../domain/rules";
import {
    CASES
} from "../../domain/inquiry";
import {
    algorithmSteps
} from "../../domain/simulation-lab";
import {
    proposalText
} from "../../domain/committee";
import {
    riskConclusion,
    thresholdExplanation,
    qualityCopy
} from "../../domain/quality-copy";
import bookTemplate from "../../adapters/book.html?raw";
import bookStyle from "../../adapters/book.css?raw";
export function createBook(session) {
    function bookList(lines) {
        return "<ol>" + lines.map(line => "<li>" + safe(line) + "</li>").join("") + "</ol>";
    }

    function bookDecisions(game) {
        return game.reports.map((report, i) => {
            const items = report.filter(r => r.key).map(r => {
                const label = r.title || questionBank[r.key]?.title || PROBE_TASKS[r.key]?.title ||
                    ruleParts[r.key]?.title || "";
                const status = game.assisted.has(r.key) ? copyText.correctionAccompagnee : game.missed.has(r
                    .key) ? copyText.reponseRectifiee : copyText.validee;
                const plain = r.why.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "");
                return '<article><b>' + session.numberFor(i, r.key) + ' · ' + safe(status) + ' ' +
                    safe(label) + '</b><p>' + safe(r.chosen) + '</p><small>' + safe(plain) +
                    '</small></article>';
            });
            return "<h2>" + (i + 1) + " · " + safe(names[i]) + "</h2>" + items.join("");
        }).join("");
    }

    function returnAnnex(game) {
        const trials = game.refusal ? [
            ["J+52", game.refusal.trial],
            ["J+59", game.recheck]
        ] : [
            ["J+52", game.recheck]
        ];
        return trials.filter(([, trial]) => trial).map(([day, trial]) => '<h2>' + day +
            copyText.essaisApresCorrection + bookList(trial.rows.map(rowText)) + bookList(trial.pairs.map(
                pairText))).join("");
    }

    function detailedAnnex(game, report) {
        return copyText.annexeTechniqueMesValidationsDansLOrdre + bookList(
                session.decisionTrail(game)) +
            copyText.mesEssaisEtRevisions + bookList(report.cycles) + bookList(report.evidence) +
            bookList(game.rows.map(([n, v]) => mm(n) + " mm · " + v + " → " + session.runRule(n))) +
            report.experiments.map(bookList).join("") + copyText.journalDeBord + bookList(game.log.map(e => e
                .title + " · " + e.text)) +
            bookList(report.awardDetails) + returnAnnex(game) +
            copyText.mesReponsesEtLeursCorriges + bookDecisions(game) + '</section>';
    }

    function printableBook(game, annex = false) {
        const awards = awardsFor(game, session.analysisOfPlan().efficient);
        const report = session.createReport(game, awards);
        const template = bookTemplate;
        const sections = {
            date: new Date().toLocaleDateString("fr-FR"),
            style: bookStyle,
            summary: safe(personalReview(game)),
            risk: bookList(report.risk),
            tests: bookList(game.rows.filter(([n]) => edge.includes(n)).map(([n, v]) => mm(n) +
                copyText.mmPrevision + v + copyText.resultat + session.runRule(n))),
            cycles: bookList(report.keyCycles),
            evidence: bookList(report.keyEvidence),
            monitoring: bookList(report.monitoring),
            rate: observedRate.toLocaleString("fr-FR") + " %",
            messages: bookList(CASES[game.caseIndex].map(([id, value]) => id + " · " + mm(value) + " mm")),
            program: bookList(algorithmSteps(game.answers)),
            experiments: bookList(report.keyExperiments),
            before: safe(proposalText(decisionHistory(game).initial)),
            after: safe(proposalText(decisionHistory(game).committee)),
            conclusion: safe(riskConclusion(game)),
            threshold: safe(thresholdExplanation(game)),
            argument: bookList(report.argument),
            update: bookList(report.update),
            decision: safe(game.recheck ? qualityCopy.changed : game.updateResult),
            recheck: game.recheck ? bookList([game.updateResult, returnEvidence(game)]) : "",
            help: safe(outcomeSummary(game) + '. ' + report.help),
            changes: report.changes.length ? bookList(report.changes.slice(0, 3)) : copyText.aucuneReponseARectifier,
            metrics: bookList(session.assessmentSummary(game)),
            advice: safe(report.advice),
            awards: bookList(report.awards),
            annex: annex ? detailedAnnex(game, report) : ""
        };
        return copyText.carnetPersonnelMission07 +
            sections.style + '</style><body>' + template.replace(/@@(\w+)@@/g, (_, key) => sections[key]) +
            '</body></html>';
    }

    function downloadBook(annex) {
        if (!session.state.won) return;
        const url = URL.createObjectURL(new Blob([printableBook(session.state, annex)], {
            type: "text/html;charset=utf-8"
        }));
        const link = document.createElement("a");
        link.href = url;
        link.download = copyText.marklhorMission07V418 + (annex ? copyText.complet : copyText.synthese) + ".html";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    return {
        bookList,
        bookDecisions,
        returnAnnex,
        detailedAnnex,
        printableBook,
        downloadBook
    };
}
