import { explanationsCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { EVENT } from "../../domain/progress";
import { decisionHistory, committeeResponse } from "../../domain/rules";
import { closing } from "../../domain/presentation";
import { planNames } from "../../domain/committee";
import { adaptationText } from "../../domain/quality-copy";

export function story(game) {
    const events = game.events;
    const trial = events.findLast(e => e.type === EVENT.RETEST && e.success && e.identified);
    const {
        initial: first,
        committee: final
    } = decisionHistory(game);
    const hold = events.find(e => e.type === EVENT.HOLD);
    const lines = [];
    if (trial) {
        const where = ["pendant le calcul, avant l’enregistrement", "au moment de stocker la mesure dans la base",
            "quand le logiciel relisait la mesure"
        ];
        lines.push("Sur la bague B17, vous avez repéré où le dernier chiffre disparaissait. La perte se produisait " +
            where[trial.cause] +
            ". Après votre correction, les trois valeurs relues correspondaient aux mesures d’origine.");
    }
    if (hold) lines.push("À J+37, vous avez relevé " + hold.deviations +
        " différences sur huit et maintenu le lot à l’écart. Après votre nouvel essai, les huit valeurs concordaient."
    );
    else if (events.some(e => e.type === EVENT.EXPORT_OK)) lines.push(
        "À J+37, vous avez vérifié que les huit mesures restaient identiques après avoir enregistré puis rouvert le fichier."
    );
    if (first && final) {
        const revised = closing.some(([k]) => first.answers[k] !== final.answers[k]) || planNames(first.plan) !==
            planNames(final.plan);
        lines.push((revised ? "Après avoir écouté le comité, vous avez revu votre proposition." :
            "Vous avez maintenu votre proposition après la discussion."));
    }
    if (game.won && committeeResponse(game)) lines.push(adaptationText[committeeResponse(game)]);
    return h("section", {
        "class": "story"
    }, [h("h3", null, [words.ceQueVousAvezFait]), lines.map(line => h("p", null, [line]))]);
}
export function readingHelp() {
    return h("details", {
        "class": "guide"
    }, [h("summary", null, [words.quelquesMotsPourCommencer]), h("p", null, [words.uneBagueEstUnePieceEn]), h(
        "p", null, [h("b", null, [words.trace]), words.laValeurEnregistreePourUnePiece]), h("p", null, [h(
        "b", null, [words.api]), words.lePointDePassageEntreL]), h("p", null, [h("b", null, [words.amdec]),
        words.uneMethodePourPrevoirLesPannes
    ]), h("p", null, [h("b", null, [words.pvEtVisas]), words.leProcesVerbalResumeLesEssais]), h("p", null, [
        h("b", null, [words.testDeNonRegression]), words.unEssaiQueLOnRefait
    ])]);
}
