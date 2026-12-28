import { qualityUiCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { MONITORING } from "../../domain/quality";
import { feedbackText, qualityCopy } from "../../domain/quality-copy";
import { qualitySelect } from "../fragments/quality-ui";
import { choiceChecks } from "../../domain/checkpoint-ui";
export function createQualityUi(session) {
    function selectionFor(keys) {
        return Object.fromEntries(keys.map(key => [key, session.$("qc-" + key).value]));
    }

    function confirmScope(scope) {
        if (Object.keys(MONITORING).some(key => !scope[key])) return session.showHint("scopeHint", feedbackText.missing);
        if (!session.assessCheckpoint("J+30 · Surveillance", choiceChecks(scope, MONITORING), "scopeHint")) return;
        session.state.scope = scope;
        session.state.planned = true;
        session.refreshCycle();
        return true;
    }

    function defenceView() {
        return h("section", {
            "class": "item"
        }, [h("h3", null, [words.votreArgumentation]), h("p", null, [qualityCopy.defence]), ["risk",
            "promise"
        ].map(k => qualitySelect(k, session.state.argument?.[k])), session.costPanelView()]);
    }
    return {
        selectionFor,
        confirmScope,
        defenceView
    };
}
