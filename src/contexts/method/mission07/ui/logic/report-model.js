import { reportModelText as copyText } from "../../domain/messages";
import { EVENT } from "../../domain/progress";
import { lastCheck } from "../../domain/audit-policy";
import { correctionImpact, keyMoments, comparisonHighlights } from "../../domain/indicators";
import { cycleRecords } from "../../domain/awards";
import { awardGroups } from "../../domain/ceremony";
import { riskHistory, describeCycle, describeEvidence, testReport, rowText, pairText } from "../../domain/report-model";
import { experimentText } from "../../domain/simulation-lab";
import { delayComparison } from "../../domain/decision-copy";
import { decisionHistory } from "../../domain/rules";
import { routeConclusion, qualityFields } from "../../domain/quality-copy";
import { MONITORING } from "../../domain/quality";
export function createReportModel(session) {
    function correctionHistory(game) {
        const changes = new Map();
        for (const event of game.events) {
            if (event.type !== EVENT.DECISION || event.exploration) continue;
            for (const answer of event.responses) {
                if (!event.errors.includes(answer.key)) continue;
                const final = lastCheck(game, answer.key);
                const impact = answer.impact ?? correctionImpact(answer.key);
                if (final && (!changes.has(answer.key) || impact > changes.get(answer.key).impact)) changes.set(answer
                    .key, {
                        impact,
                        text: session.numberFor(event.step, answer.key) + " · " + answer.chosen + " → " + final
                            .chosen
                    });
            }
        }
        return [...changes.values()].sort((a, b) => b.impact - a.impact).map(c => c.text);
    }

    function createReport(game, awards) {
        const trials = game.events.filter(e => e.type === EVENT.RETEST);
        const cycles = cycleRecords(game.events);
        const support = game.events.filter(e => e.type === EVENT.HELP && !e.exploration).flatMap(e => e.keys.map(
            key => session.numberFor(e.step, key)));
        return {
            awardDetails: awards.map(a => a.title + " · " + a.reason),
            awards: awardGroups(awards).map(([family, items]) => family + " · " + items.map(a => a.title).join(", ")),
            risk: riskHistory(game),
            cycles: cycles.map(describeCycle),
            evidence: trials.map(describeEvidence),
            keyCycles: keyMoments(cycles, t => !t.passed).map(describeCycle),
            keyEvidence: keyMoments(trials, e => !e.success || !e.identified).map(describeEvidence),
            keyExperiments: comparisonHighlights(game).map(experimentText),
            experiments: game.experiments.map(testReport),
            changes: correctionHistory(game),
            help: support.length ? copyText.correctionsAccompagnees + [...new Set(support)].join(", ") :
                copyText.aucuneReponseAutomatiqueAppliquee,
            argument: [...["risk", "promise", "trade"].map(k => lastCheck(game, k).chosen), ...delayComparison(
                decisionHistory(game).committee.plan)],
            update: [...game.batch.map(rowText), ...game.pairs.map(pairText), routeConclusion(game), ...["update",
                "method", "nextAction", "repeat"
            ].map(k => lastCheck(game, k)?.chosen).filter(Boolean)],
            monitoring: Object.keys(MONITORING).map(k => qualityFields[k][1][game.scope[k]]),
            advice: session.learningReport(game).next
        };
    }

    function decisionTrail(game) {
        return game.events.filter(e => e.type === EVENT.DECISION).flatMap(e =>
            e.responses.map(r => {
                const context = e.automatic ? copyText.correctionAccompagnee : e.exploration ? copyText.nouvelEssai :
                    copyText.decision;
                const status = r.pending ? copyText.enAttente : r.ok ? copyText.valide : copyText.aRevoir;
                const tip = !r.ok && r.why ? " · " + r.why.replace(/<[^>]*>/g, " ") : "";
                return [context, session.numberFor(e.step, r.key), status, r.chosen].join(" · ") + tip;
            }));
    }
    return {
        correctionHistory,
        createReport,
        decisionTrail
    };
}
