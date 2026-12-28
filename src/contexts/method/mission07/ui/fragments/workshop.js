import { h } from "vue";
import { money, LIMIT } from "../../domain/domain";
export function choice(key, items, selected, multi = false) {
    return items.map((item, i) => {
        const [title, detail, cost, time] = Array.isArray(item) ? item : [item];
        return h("label", null, [h("input", {
            "type": multi ? "checkbox" : "radio",
            "name": key,
            "value": i,
            checked: Boolean((multi ? selected.includes(i) : selected === i) ? "checked" : "")
        }), h("span", null, [title, detail ? [h("br"), detail] : "", cost ? h("small", null, [money(
            cost), " · ", time, " j"]) : ""])])
    });
}
export const button = (action, label, primary = false) =>
    h("button", {
        "data-action": action,
        "class": primary ? "primary" : ""
    }, [label]);
export const clue = (i, text) => h("button", {
    "data-proof": i
}, [text, " ↗"]);
export const detail = (title, body) => h("details", null, [h("summary", null, [title]), h("p", null, [body])]);
export const metric = (label, v) => h("div", null, [h("small", null, [label]), h("b", null, [v])]);
export const note = txt => h("div", {
    "class": "notice"
}, [txt]);
export const safe = t => String(t ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
export const costText = e => h("b", {
    "class": e.fits ? "good" : "bad"
}, [money(e.cost), " / ", money(LIMIT
    .money), " · ", e.days, " / ", LIMIT.time, " j"]);

export const orderedList = lines => h("ol", lines.map(line => h("li", [line])));
