import WorkshopField from "../WorkshopField.vue";
import { controls, workshopCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { workshopText as copyText } from "../../domain/messages";
import { choice, note, costText, button } from "../fragments/workshop";
import { gates, mm } from "../../domain/domain";
import { table } from "../fragments/documents";
export function createWorkshop(session) {
    const field = (name, title, placeholder = "") => h(WorkshopField, {
        name,
        title,
        placeholder,
        value: session.val(name)
    });
    const menu = (name, title, options) => h(WorkshopField, {
        name,
        title,
        options,
        value: session.val(name)
    });
    const ask = (key, title, list) => [h("h3", null, [title]), choice(key, list, session.val(key))];


    function formula() {
        const sign = key => controls.comparisons[session.val(key)] || "?";
        const low = session.val("lo") || "?";
        const high = session.val("hi") || "?";
        return ["SI", low, sign("left"), "x", sign("right"), high].join(" ") + copyText.alorsOkSinonNok;
    }

    function guardField() {
        return session.path() === null ? "" : menu("guard", session.path() === 1 ? copyText.siLeServeurNeRepondPlus :
            copyText.siLaMachineUtiliseUneAncienneRegle, gates[session.path() === 1 ? 3 : 2])
    }

    function reserve() {
        return session.path() === null ? "" : note([words.projectionAvecQuatreEssaisSepares, h("br"), costText(session
            .estimate(true)), h("br"), words.vosEssaisAuxLimitesSontInclus])
    }

    function customRows() {
        return session.state.rows.length ? table(["mm", copyText.prediction, copyText.action], session.state.rows.map(([
                n, v
            ],
            i) => [mm(n), v, h("button", {
            "data-remove": i
        }, [words.retirer])])) : copyText.aucunCasEnregistre;
    }

    return {
        field,
        menu,
        ask,
        formula,
        guardField,
        reserve,
        customRows
    };
}
