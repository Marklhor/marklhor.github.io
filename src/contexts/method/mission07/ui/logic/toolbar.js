import { h } from "vue";
import { toolbarText as copyText } from "../../domain/messages";
import { icons } from "../../domain/toolbar";
export function createToolbar(session) {
    function tool(id, icon, label, extra = "") {
        const el = session.$(id);
        el.setAttribute("aria-label", label);
        el.dataset.tip = label;
        session.mountView(el,
            [h("svg", {
                "width": "21",
                "height": "21",
                "viewBox": "0 0 24 24",
                "fill": "none",
                "stroke": "currentColor",
                "stroke-width": "2",
                "stroke-linecap": "round",
                "stroke-linejoin": "round",
                "aria-hidden": "true"
            }, [h("path", {
                "d": icons[icon]
            })]), extra]);
    }

    function setJournalCount(count) {
        tool("history", "history", copyText.carnetDeDecisions + count + ")", h("span", null, [count]));
    }

    function soundIcon(enabled) {
        tool("sound", enabled ? "sound" : "silent", enabled ? copyText.couperLeSon : copyText.activerLeSon);
    }

    function motionIcon(paused) {
        tool("motion", paused ? "resume" : "pause", paused ? copyText.reprendreLAnimation : copyText.mettreEnPause);
    }

    function setupTools() {
        setJournalCount(0);
        tool("reset", "reset", copyText.recommencer);
        motionIcon(false);
        soundIcon(true);
        session.$("motion").onclick = () => motionIcon(session.$("scene").classList.toggle("stopped"));
    }
    return {
        tool,
        setJournalCount,
        soundIcon,
        motionIcon,
        setupTools
    };
}
