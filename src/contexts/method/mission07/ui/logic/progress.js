import { progressText as copyText } from "../../domain/messages";
import { level } from "../../domain/questions";
export function createProgress(session) {
    function learningReport(game) {
        const all = game.reports.flat().filter(row => row.key);
        const core = all.filter(row => !session.isExercise(row.key));
        const extra = all.filter(row => session.isExercise(row.key));
        const critical = core.filter(row => level(row.key) === "critical");
        const groups = [
            [],
            [],
            []
        ];
        for (const row of core) {
            const index = game.assisted.has(row.key) ? 2 : game.missed.has(row.key) ? 1 : 0;
            groups[index].push(row);
        }
        const strength = game.holds.length ?
            copyText.onVousDemandaitDeRedemarrerVousAvez :
            game.first[3] ?
            copyText.vousAvezPrevuLesEssaisAuxLimites :
            copyText.vousAvezConfronteLaDecisionDuPoste;
        const next = session.targetedAdvice(game, all);
        return {
            core,
            extra,
            critical,
            groups,
            strength,
            next
        };
    }
    return {
        learningReport
    };
}
