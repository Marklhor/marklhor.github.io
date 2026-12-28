import {
    RULE_KEYS,
    PROBE_KEYS,
    SAFE_RULE,
    valid
} from "./specification";
export const CASES = [
    [
        ["C15", 19800],
        ["C16", 20200],
        ["C15", 19800],
        ["C17", 20201],
        ["C18", 19890],
        ["C17", 20200],
        ["C18", 19890],
        ["C19", 20101],
        ["C19", 20102]
    ],
    [
        ["B02", 19799],
        ["B01", 20000],
        ["B03", 19800],
        ["B05", 20200],
        ["B02", 19801],
        ["B04", 20205],
        ["B05", 20201],
        ["B03", 19800]
    ],
    [
        ["A04", 20202],
        ["A01", 19990],
        ["A02", 19799],
        ["A05", 20200],
        ["A01", 19990],
        ["A03", 20203],
        ["A04", 20199],
        ["A01", 19990]
    ]
];
export const ID_FIELDS = ["duplicateIds", "conflictIds", "releasedIds"];
export const transferKeys = [...ID_FIELDS, ...RULE_KEYS, "order", "isolate"];
export const finalQuestions = Object.fromEntries(["defence", ...transferKeys, ...PROBE_KEYS].map((key, i) => [key,
    "Q8." + (8 + i)
]));
export function groupMessages(rows) {
    const groups = new Map();
    for (const [id, n] of rows) {
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id).push(n);
    }
    return [...groups].sort(([a], [b]) => a.localeCompare(b));
}
export function simulate(rows, rule) {
    const read = n => rule.precisionRule === SAFE_RULE.precisionRule ? n : Math.round(n / 10) * 10;
    return groupMessages(rows).map(([id, raw]) => {
        const values = raw.map(read);
        const count = rule.repeatRule === SAFE_RULE.repeatRule ? 1 : values.length;
        if (rule.policy === SAFE_RULE.policy && new Set(values).size > 1) return [id, null, "À vérifier",
            count
        ];
        const n = rule.policy === 2 ? values.at(-1) : values[0];
        return [id, n, valid(n) ? "Acceptée" : "Refusée", count];
    });
}
export function firstComparison(rows) {
    return [rows, [...rows].reverse()].map(messages => simulate(messages, {
            ...SAFE_RULE,
            policy: 0
        })
        .filter(([, n]) => valid(n)).map(([id]) => id).join(" "));
}
export function orderLesson(rows) {
    const [a, b] = firstComparison(rows);
    const equal = a.split(" ").length === b.split(" ").length;
    return "Si l’on garde le premier message de chaque pièce, on accepte " + a + " dans l’ordre reçu et " + b +
        " dans l’ordre inverse. " +
        (equal ? "Le total reste le même, mais les pièces changent. Un compteur seul masque cette erreur." :
            "Changer l’ordre change les sorties. Vérifiez chaque numéro et sa mesure d’origine.");
}
export function caseAnswers(rows) {
    const groups = groupMessages(rows);
    const ids = predicate => groups.filter(([, values]) => predicate(values)).map(([id]) => id);
    return [ids(v => v.length > 1), ids(v => new Set(v).size > 1), ids(v => new Set(v).size === 1 && valid(v[0]))];
}
export const parseIds = s => String(s).trim().toUpperCase().split(/[\s,;]+/).filter(Boolean).sort();
export const matchesIds = (s, ids) => parseIds(s).join(" ") === ids.join(" ");
export const proofComplete = game => game.runs.includes("forward") && game.runs.includes("reverse");
export const defenceFor = ids => ids.includes("prep") ? 1 : 0;
