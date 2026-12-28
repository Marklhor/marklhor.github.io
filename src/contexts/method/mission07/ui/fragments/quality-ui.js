import { qualityUiCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { qualityFields } from "../../domain/quality-copy";
import { CHECK_IDS } from "../../domain/audit-policy";
export function qualitySelect(key, selected) {
    const [title, options] = qualityFields[key];
    const choices = Object.entries(options).map(([id, label]) => h("option", {
        "value": id,
        selected: (id === selected)
    }, [label]));
    return h("label", {
        "class": "entry"
    }, [CHECK_IDS[key], " · ", title, h("select", {
        "id": ("qc-") + (key)
    }, [h("option", {
        "value": ""
    }, [words.choisir]), choices]), h("span", {
        "class": "quality-answer",
        "aria-live": "polite"
    }, [((options[selected]) ?? "")])]);
}
