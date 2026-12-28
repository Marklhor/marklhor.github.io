import { mm, money, paths, risks, verdict } from "./domain";
import { closingWords, awardGroups } from "./ceremony";
import { competencies } from "./skills";
import { outcomeSummary } from "./report-model";
import { closing } from "./presentation";
import { planNames } from "./committee";
import { SERIES, observedRate, decisionHistory } from "./rules";
import { riskScore } from "./assessment";
import { riskConclusion, thresholdExplanation, routeConclusion } from "./quality-copy";
import { TECHNICIAN, delayScenario, differences } from "./audit-policy";
import { metrics, resultCounts, supplementaryResults } from "./indicators";
import { edge, valid } from "./specification";
import { algorithmSteps } from "./simulation-lab";

export function campaigns(game) {
    const trials = [["J+45", { rows: game.batch, pairs: game.pairs }]];
    if (game.refusal) trials.push(["J+52", game.refusal.trial]);
    if (game.recheck) trials.push([game.refusal ? "J+59" : "J+52", game.recheck]);
    return trials;
}

function outcomes(game, learning) {
    const groups = [
        ["Questions principales", resultCounts(game, learning.core)],
        ["Dont décisions critiques", resultCounts(game, learning.critical)],
        ["Contrôles complémentaires", supplementaryResults(game)]
    ];
    if (learning.extra.length) groups.push(["Après une aide", resultCounts(game, learning.extra)]);
    return groups.map(([name, row]) => [name, row.passed + "/" + row.total, row.direct, row.corrected, row.assisted]);
}

function trialCosts() {
    return ["client1", "client2"].map((client, i) => {
        const base = delayScenario(client);
        const revised = delayScenario(client, TECHNICIAN.revisedProbability);
        return [i ? "Décaler la livraison" : "Décaler les essais", ...[base.direct, base.average, revised.average, base.worst].map(money)];
    });
}

export function evidenceTable(rows, runRule) {
    return rows.map(([n, prediction]) => [mm(n), prediction, runRule(n), verdict(valid(n))]);
}

export function experimentRows(trials) {
    return trials.map((trial, index) => {
        const reverse = trial.direction === "reverse";
        const forecast = reverse ? "Même règle" : trial.forecast + " · " + (trial.prediction || "aucune pièce");
        return [(index + 1) + (reverse ? " · Inversé" : " · Reçu"), forecast, trial.accepted.join(", ") || "Aucune"];
    });
}

export function summaryModel(game, learning, awards, runRule, estimate) {
    const { initial, committee } = decisionHistory(game);
    const [, , verdicts] = closing.find(([key]) => key === "verdict");
    const changed = initial.answers.verdict !== committee.answers.verdict;
    const scores = outcomes(game, learning);
    const stages = campaigns(game);
    const readings = SERIES.reduce((total, [, count]) => total + count, 0);
    const activity = metrics(game);
    const entry = key => learning.core.find(row => row.key === key)?.chosen;
    const tests = game.rows.filter(([n]) => edge.includes(n));
    const total = game.experiments.length;
    const trials = game.experiments.filter((_, i) => i === 0 || i >= total - 2);
    return {
        scores: [[game.first.length + "/8", "Étapes terminées"], [scores[0][1], "Questions principales"], [scores[2][1], "Contrôles complémentaires"]],
        message: closingWords(awards),
        summary: "Vous avez testé la solution du fournisseur, négocié ses conditions de reprise et vérifié les mesures jusqu’à " + stages.at(-1)[0] + ".",
        risks: [["Défaillance", "Gravité", "Fréquence", "Détection", "Criticité"], risks.map(([name,...notes]) => [name, ...notes, riskScore(notes)])],
        tests: [["Diamètre (mm)", "Prévision", "Résultat", "Attendu"], evidenceTable(tests, runRule)],
        architecture: paths[game.answers.path][0] + ". " + paths[game.answers.path][1] + " Le plan d’essais et la solution représentent " + money(estimate.cost) + " et " + estimate.days + " jours.",
        cycle: [
            ["P","Préparer","Retrouver le premier endroit où la mesure change. Votre diagnostic s’est porté sur cette cause. " + entry("diagnosis") + "."],
            ["D","Réaliser",entry("diagnosisMeaning") + ". Vous avez rejoué les mêmes mesures après la modification."],
            ["C","Vérifier",game.tested.filter(row => row.ok).length + " mesures fidèles sur " + game.tested.length + ". Par exemple, " + mm(game.tested[0].raw) + " mm à l’entrée et " + mm(game.tested[0].result) + " mm à la relecture."],
            ["A","Ajuster",entry("close")]
        ],
        monitoring: [["Période", "Fiches contrôlées", "Écarts"], SERIES],
        rate: "Sur " + readings + " fiches, " + observedRate.toLocaleString("fr-FR") + " % présentent un écart.",
        program: algorithmSteps(game.answers),
        experiments: [["Ordre des messages", "Prévision", "Pièces acceptées"], experimentRows(trials)],
        proposal: verdicts[initial.answers.verdict],
        rationale: changed && initial.answers.verdict === 0
            ? "Un contrôle manuel ne remplace ni l’accord de la qualité ni celui des opérateurs."
            : "Le procès-verbal du fournisseur ne remplace pas les deux accords nécessaires à la reprise.",
        committee: changed ? verdicts[committee.answers.verdict] : "Je maintiens ma décision de garder le lot isolé jusqu’aux deux signatures.",
        plan: planNames(committee.plan),
        costs: [["Option", "Pénalité", "Moyenne à 20 %", "Moyenne à 30 %", "Maximum"], trialCosts()],
        threshold: thresholdExplanation(game),
        conclusion: riskConclusion(game),
        routes: routeConclusion(game),
        timeline: [["Contrôle", "Fiches altérées", "Décision"], stages.map(([day, trial]) => {
            const changed = differences(trial.rows);
            return [day, changed.map(row => row.id).join(", ") || "Aucune", changed.length ? "Suspendre la mise à jour" : "Soumettre aux signataires"];
        })],
        outcome: game.updateResult,
        achievement: outcomeSummary(game) + ". " + activity.checks + " contrôles distincts. " + (activity.difficulties ? "Vous avez rencontré des difficultés sur " + activity.difficulties + (activity.difficulties === 1 ? " question." : " questions.") : "Aucune difficulté relevée au premier passage."),
        results: [["Évaluation", "Validé", "Direct", "Rectifié", "Avec aide"], scores],
        skills: [["Compétence", "Premier passage", "Après reprise", "Avec aide"], competencies.map((name, i) => {
            const counts = resultCounts(game, learning.core.filter(row => row.step === i));
            return [name, counts.direct, counts.corrected, counts.assisted];
        })],
        awards: awardGroups(awards),
        advice: learning.next
    };
}
