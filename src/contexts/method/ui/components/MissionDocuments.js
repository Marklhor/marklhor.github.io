import { pilotCopy } from "../../domain/pilot.content";
import { missionDocumentsCopy as copy } from "../../domain/missionDocuments.content";
import { questions, criteria } from "../../domain/mission";
import { DocumentId, documentCount, decisionPage, planPage } from "../../domain/mission";
import { h } from "vue";
import { InterventionLab } from "../../domain/simulation";
import { MissionEvidence } from "./MissionEvidence";
import { MissionPlan } from "./MissionPlan";
export function MissionDocuments({ session }) {
    const {
        evidenceFiles,
        currentMission,
        isCorrect,
        docNames,
        viewed,
        chooseAction,
        duties,
        qualified,
        followUpTopics,
    } = session;
    const documentButton = (key, i, label, on = false) =>
        h(
            "button",
            {
                onClick: () => chooseAction({ [key + "10"]: String(i) }),
                ["data-" + key + "10"]: i,
                "aria-pressed": !!on,
                disabled: key === "answer" && !viewed(currentMission()),
            },
            [label],
        );

    function renderCase() {
        const f = currentMission(),
            n = f.doc;

        const count = docNames.filter((_, i) => isCorrect(f, i)).length;
        const tabs = docNames.map((x, i) =>
            documentButton("doc", i, (isCorrect(f, i) ? "✓ " : i + 1 + " · ") + x, n === i),
        );
        let html = [
            h("small", null, [copy.title, count, copy.documents(documentCount)]),
            h("h2", null, [copy.acceptance]),
            h("p", null, [copy.request]),
            objectives,
            renderHistory(f),
            h(
                "div",
                {
                    class: "docs9",
                },
                [tabs],
            ),
        ];
        if (f.reopened.length)
            html = [
                html,
                h(
                    "p",
                    {
                        class: "warning",
                        role: "status",
                    },
                    [copy.reopen, f.reopened.map((i) => duties[i][0]).join(copy.and)],
                ),
            ];
        if (n < documentCount) {
            if (qualified(f)) html = [html, documentButton("doc", planPage, copy.resume)];

            const item = evidenceFiles[n],
                ok = isCorrect(f, n),
                seen = viewed(f);
            const opts = n === DocumentId.conditions ? copy.clauses : item[4];
            const why =
                n === DocumentId.conditions ? (f.path ? copy.articleRequired : copy.articleAllows) : item[3];
            let article = [
                h(
                    "h3",
                    {
                        tabindex: "-1",
                        id: "docTitle",
                    },
                    [item?.[0] || copy.conditions],
                ),
                h("p", null, [criteria[n]]),
                h(MissionEvidence, { session, documentButton }),
                h("h4", null, [questions[n]]),
                h(
                    "div",
                    {
                        class: "options9",
                    },
                    [opts.map((x, i) => documentButton("answer", i, x, f.answers[n] === i))],
                ),
                h(
                    "p",
                    {
                        id: "feedback10",
                        role: "status",
                    },
                    [
                        !seen
                            ? copy.instructions
                            : f.answers[n] === -1
                              ? ""
                              : (ok ? copy.confirmed : copy.retry) + why,
                    ],
                ),
            ];
            if (ok && count < documentCount)
                article = [
                    article,
                    h(
                        "button",
                        {
                            onClick: () => chooseAction({ next10: "1" }),
                            class: "primary",
                            "data-next10": "1",
                        },
                        [copy.next],
                    ),
                ];
            if (count === documentCount)
                article = [
                    article,
                    h(
                        "button",
                        {
                            onClick: () => chooseAction({ doc10: String(decisionPage) }),
                            class: "primary",
                            "data-doc10": String(decisionPage),
                        },
                        [copy.meeting],
                    ),
                ];
            html = [html, h("article", null, [article])];
        } else if (n === decisionPage) {
            let article = [
                h(
                    "h3",
                    {
                        id: "docTitle",
                        tabindex: "-1",
                    },
                    [copy.commitment],
                ),
                h("p", null, [copy.throughput]),
                h(
                    "div",
                    {
                        class: "options9",
                    },
                    [copy.decisions.map((x, i) => documentButton("decision", i, x, f.decision === i))],
                ),
            ];
            const ok = f.decision === f.path + 1;
            if (ok)
                article = [
                    article,
                    [
                        h("h4", null, [copy.clause]),
                        h(
                            "div",
                            {
                                class: "options9",
                            },
                            [copy.reasons.map((x, i) => documentButton("why", i, x, f.reason === i))],
                        ),
                    ],
                ];
            html = [
                html,
                h("article", null, [
                    article,
                    h(
                        "p",
                        {
                            id: "feedback10",
                            role: "status",
                        },
                        [
                            qualified(f)
                                ? copy.justified
                                : ok
                                  ? f.reason < 0
                                      ? copy.result
                                      : copy.storage
                                  : f.decision < 0
                                    ? ""
                                    : f.decision === 0
                                      ? copy.thirdArticle
                                      : f.decision === 3
                                        ? copy.trial
                                        : copy.inspect,
                        ],
                    ),
                    qualified(f)
                        ? h(
                              "button",
                              {
                                  onClick: () => chooseAction({ doc10: String(planPage) }),
                                  class: "primary",
                                  "data-doc10": String(planPage),
                              },
                              [copy.openPlan],
                          )
                        : "",
                ]),
            ];
        } else html = [html, h(MissionPlan, { session })];
        return html;
    }

    const pilotHeadings = pilotCopy.headings;
    const objectives = h(
        "div",
        {
            class: "goals13",
        },
        [h("b", null, [copy.objectives]), h("p", null, [copy.reception]), h("p", null, [copy.followUp])],
    );
    const eventLabels = copy.eventLabels;

    function renderHistory(f) {
        const rows = f.history13.map(
            ([k, i, v, day]) =>
                eventLabels[k] +
                (k === 21
                    ? " · " + Object.values(InterventionLab.faults)[i]
                    : k === 22
                      ? " · " + i + copy.sampleSize
                      : k === 24
                        ? " · " + followUpTopics[i][0]
                        : [23, 27].includes(k)
                          ? " · " + duties[i][0]
                          : "") +
                ([0, 1].includes(k)
                    ? " · " + duties[i][0] + " · " + duties[i][1] + " · " + duties[i][2]
                    : k === 5
                      ? " · " + pilotHeadings[i] + (v > 0 ? " · " + v + copy.sampleDay + day : copy.baseline)
                      : k === 18
                        ? i
                            ? copy.postponed
                            : copy.reserved
                        : ""),
        );
        return h(
            "details",
            {
                class: "hist13",
            },
            [
                h("summary", null, [copy.history, rows.length, ")"]),
                h("ol", null, [rows.map((v) => h("li", null, [v]))]),
            ],
        );
    }
    return renderCase();
}
