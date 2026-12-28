import {
    finalQuestions
} from "./inquiry";
import {
    recommended
} from "./catalogue";
import {
    plan,
    risks,
    mm
} from "./domain";
import {
    SAFE_RULE,
    DIAMETER
} from "./specification";
import {
    riskScore
} from "./assessment";
export const questionSets = [
    ["talk", "type2", "type0", "type1", "q0", "q1", "q2", "need"],
    ["cause", "effect", "prevent", "score0", "score1", "score2", "priority", "control", "residual", "tie",
        "riskCheck", "riskCheckMeaning"
    ],
    ["path", "precision", "lo", "left", "right", "hi", "input", "display", "journal", "guard", "lab"],
    ["rows", "packs"],
    ["review", "refactor", "offer", "counter", "choice", "proof"],
    ["stop", "fix", "diagnosis", "diagnosisMeaning"],
    ["ratio", "close", "owner", "rateCheck", "rateCheckMeaning"],
    ["patch", "count37", "release", "traceCheck", "traceCheckMeaning", "verdict", "evidence", "prevention",
        "schedule", ...Object.keys(finalQuestions)
    ]
];
export const pedagogical = new Set(["talk", "type2", "type0", "type1", "q0", "q1", "q2", "cause", "effect",
"review"]);
export const solutions = {
    ...recommended,
    type0: 0,
    type1: 1,
    type2: 2,
    q0: plan[0][2],
    q1: plan[1][2],
    q2: plan[2][2],
    ...SAFE_RULE,
    priority: 0,
    residual: "10",
    ...Object.fromEntries(risks.map(([, g, f, d], i) => ["score" + i, String(riskScore([g, f, d]))])),
    precision: 1,
    lo: mm(DIAMETER.min),
    left: 0,
    right: 0,
    hi: mm(DIAMETER.max),
    input: 0,
    display: 1,
    journal: 0,
    guard: 0,
    ratio: "0,2 %"
};
export const technical = new Set(["score0", "score1", "score2", "residual", "precision", "lo", "left", "right", "hi",
    "input", "display", "journal", "ratio", "count37"
]);
export const level = k => pedagogical.has(k) ? "learn" : technical.has(k) ? "tech" : "critical";
export const ordered = (i, arr) => questionSets[i].filter(k => arr.includes(k));
