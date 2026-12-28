import { skillsCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { skillsText as copyText } from "../../domain/messages";
import { COACHING_WEIGHTS, coaching, competencies } from "../../domain/skills";
import { EVENT } from "../../domain/progress";
import { level } from "../../domain/questions";
import { CHECK_IDS } from "../../domain/audit-policy";
import { planningAdvice } from "../../domain/hearing";
import { note } from "../fragments/workshop";
export function createSkills(session) {
    function guidancePriority(game, key) {
        const w = COACHING_WEIGHTS;
        const attempts = game.events.filter(e => e.type === EVENT.DECISION && !e.exploration && e.errors.includes(
            key)).length;
        const practiced = game.reports.some(rows => rows.some(r => r.key === key) &&
            rows.filter(r => session.isExercise(r.key) && r.ok).length === 2);
        return w[level(key)] + w.retry * Math.max(0, attempts - 1) + (game.assisted.has(key) ? w.help : 0) - (
            practiced ? w.transfer : 0);
    }

    function targetedAdvice(game, rows) {
        const key = [...game.missed].sort((a, b) => guidancePriority(game, b) - guidancePriority(game, a))[0];
        if (!key)
            return copyText.pourAllerPlusLoinRefaitesLaMission;
        if (CHECK_IDS[key]) return CHECK_IDS[key] + " · " + game.events.flatMap(e => e.responses || []).find(r => r
            .key === key && !r.ok)?.why;
        const row = rows.find(item => item.key === key);
        const text = (key === "schedule" && planningAdvice(game)) || coaching.find(([keys]) => keys.split(" ")
            .includes(key))?.[1];
        const local = ["guard", "lab", "path"].includes(key) && game.answers.path === 0;
        const tip = local ?
            copyText.choisissezLAncienneRegleDeControleVerifiez :
            text;
        return (row ? session.numberFor(row.step, key) + " · " : "") + (tip ||
            copyText.refaitesLeMemeEssaiSurUneAutre);
    }

    function skillsView(game) {
        const lines = competencies.map((name, i) => {
            const rows = game.reports[i].filter(r => r.key);
            const errors = rows.concat(Object.keys(CHECK_IDS).filter(key => CHECK_IDS[key].startsWith("Q" + (
                i + 1) + ".")).map(key => ({
                key
            }))).filter(r => game.missed.has(r.key)).map(r => session.numberFor(i, r.key));
            const help = rows.some(r => game.assisted.has(r.key));
            const status = help ? copyText.avecAccompagnement : errors.length ? copyText
                .vousAvezRectifieVotreReponse :
                copyText.enAutonomie;
            return h("li", null, [h("b", null, [name]), h("br"), status, errors.length ? " · " + errors.join(
                ", ") : ""]);
        });
        const retries = game.events.filter(e => e.type === EVENT.DECISION && e.exploration && e.errors.length);
        return [h("h3", null, [words.vosCompetencesDansCetteSimulation]), h("ul", {
            "class": "skills"
        }, [lines]), note(copyText.lesResultatsInitiauxRestentAcquisEssaisUlterieurs + retries.length +
            ". Le badge Maître du PDCA demande une comparaison expliquée aux limites et le contrôle à J+45, une cause démontrée, une correction testée, un export fidèle et une reprise maîtrisée."
        )];
    }
    return {
        guidancePriority,
        targetedAdvice,
        skillsView
    };
}
