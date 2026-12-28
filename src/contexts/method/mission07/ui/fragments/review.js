import { h } from "vue";
import { reviewTextFragments as copyText } from "../../domain/messages";
export function specialty() {
    return copyText.gardienDesEcarts
}
export function summarySection(title, content, id = null) {
    return h("details", {
        "class": "summaryGroup",
        id: id || undefined
    }, [h("summary", null, [title]), content]);
}
export function scoreTiles(group) {
    const [
        [title, total], ...items
    ] = group;
    return [h("h3", null, [title, " · ", total]), h("div", {
        "class": "scoreTiles"
    }, [items.map(([label, n]) =>
        h("div", null, [h("strong", null, [n]), h("span", null, [label])]))])];
}
