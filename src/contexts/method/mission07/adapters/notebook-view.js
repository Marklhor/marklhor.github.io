import { blocks } from "../ui/guardianArt";
import { cleanText } from "../domain/notebook";

export const orbit = '<svg class="orbit" aria-hidden="true" viewBox="-120 -120 240 240"><use href="#orbit"/></svg>';

export function escapeText(text) {
    return cleanText(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function table([columns, rows]) {
    const cells = (values, tag) => values.map(value => (tag === "th" ? '<th scope="col">' : "<td>") + escapeText(value) + "</" + tag + ">").join("");
    return "<table><thead><tr>" + cells(columns, "th") + "</tr></thead><tbody>" +
        rows.map(row => "<tr>" + cells(row, "td") + "</tr>").join("") + "</tbody></table>";
}

export const list = rows => "<ol>" + rows.map(row => "<li>" + escapeText(row) + "</li>").join("") + "</ol>";

export function guardian() {
    const colors = { a:"#ff9a45", c:"#d95218", h:"#344262", t:"#cae2ff", s:"#7297c7", d:"#091a2b", r:"#50ffc2", x:"#fff5c3" };
    const pixels = blocks.flatMap((row, y) => [...row].map((key,x) => colors[key] ?
        `<rect x="${x+4}" y="${y+4}" width="1.03" height="1.03" fill="${colors[key]}"/>` : "")).join("");
    return '<svg viewBox="0 0 31 31" role="img" aria-label="Le Gardien des écarts" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="15.5" cy="15.5" r="14" fill="none" stroke="#77bded" stroke-width=".15" stroke-dasharray=".65 .9"/>' +
        '<ellipse cx="15.5" cy="26.4" rx="10" ry="1.3" fill="#061929"/>' + pixels + "</svg>";
}

export function summaryView(model) {
    const data = {};
    for (const [key, value] of Object.entries(model)) {
        if (typeof value === "string") data[key] = escapeText(value);
    }
    for (const key of ["risks","tests","monitoring","experiments","costs","timeline","results","skills"]) {
        data[key] = table(model[key]);
    }
    data.guardian = guardian();
    data.program = list(model.program);
    data.scores = model.scores.map(([score, title]) =>
        `<div><b>${escapeText(score)}</b>${escapeText(title)}</div>`).join("");
    data.cycle = model.cycle.map(([letter, title, note]) =>
        `<div><b><span>${letter}</span>${escapeText(title)}</b><p>${escapeText(note)}</p></div>`).join("");
    const distinctions = model.awards.flatMap(([, items]) => items);
    data.stamps = distinctions.slice(0, 3).map(item =>
        '<span>★ ' + escapeText(item.title) + '</span>').join("");
    data.awards = model.awards.map(([family,items]) =>
        `<div class="badge"><div class="family">${escapeText(family)}</div><b>${items.map(a=>escapeText(a.title)).join(" · ")}</b></div>`).join("");
    return data;
}
