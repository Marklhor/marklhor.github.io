import { explanationsCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { explanationsText as copyText } from "../../domain/messages";
import { EVENT } from "../../domain/progress";
import { returnPhase } from "../../domain/assessment";
import { recoveryStages, phaseNames } from "../../domain/cycles";
import { sameTrial } from "../../domain/awards";
import { note } from "../fragments/workshop";
import { edgeChoices } from "../../domain/explanations";
export function createExplanations(session) {
    function cycleDrawing(step, limit, selected) {
        const rows = session.state.events.filter(e => e.step === step);
        const loops = [];
        for (const event of rows) {
            if (event.type === EVENT.HOLD) loops.push([2, 0]);
            if (event.type === EVENT.RETEST && (!event.success || !event.identified)) loops.push([2, returnPhase(
                event)]);
            if (event.type === EVENT.DECISION && event.errors.length) {
                const targets = event.errors.map(key => recoveryStages[key]).filter(n => n != null);
                if (targets.length) loops.push([step === 5 || Math.min(...targets) === 2 ? 2 : 3, Math.min(...
                    targets)]);
            }
        }
        const last = loops.at(-1);
        const x = n => 32 + n * 84;
        const nodes = phaseNames.map((name, i) => [h("circle", {
            "cx": x(i),
            "cy": "24",
            "r": "15",
            "fill": selected ===
                i ? '#86daff' : i <= limit ? '#abebcd' : '#536376'
        }), h("text", {
            "x": x(i),
            "y": "29",
            "text-anchor": "middle",
            "fill": "#101724",
            "font-size": "15",
            "font-weight": "700"
        }, [name[0]])]);
        const caption = last ? copyText.dernierRetour + phaseNames[last[0]] + " → " + phaseNames[last[1]] :
            copyText.suivezLesQuatreEtapesAvecLesBoutons;
        let path = "";
        if (last) {
            const [a, b] = last.map(x);
            path = [h("path", {
                "class": "arc",
                "d": ("M") + (a + 6) + (" 39 C") + (a + 48) + (" 84 ") + (b - 48) + (" 84 ") + (b - 6) + (
                    " 39"),
                "stroke": "#ffb365",
                "stroke-width": "2.5",
                "fill": "none"
            }), h("path", {
                "d": ("M") + (b - 6) + (" 38 l-12 4 9 9Z"),
                "fill": "#ffb365"
            })];
        }
        return h("figure", {
            "class": "journey"
        }, [h("svg", {
            "aria-hidden": "true",
            "viewBox": ("0 0 316 ") + (last ? 80 : 46)
        }, [h("path", {
            "d": "M32 24H284",
            "stroke": "#709ab8",
            "stroke-width": "2"
        }), path, nodes]), h("figcaption", null, [caption])]);
    }

    function edgeQuiz() {
        if (session.state.events.some(e => e.type === EVENT.INTERPRETED && sameTrial(e, session.state))) return note(
            copyText.vousAvezRepereLesDeuxValeursHors
        );
        return [h("h3", null, [words.pourquoiAvoirChoisi19799Et]), edgeChoices.map((s, i) =>
            h("button", {
                "class": "edgeChoice",
                "data-edge": i
            }, [s])), h("p", {
            "id": "edgeHint",
            "role": "status"
        })];
    }
    return {
        cycleDrawing,
        edgeQuiz
    };
}
