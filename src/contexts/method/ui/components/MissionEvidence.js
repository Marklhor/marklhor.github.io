import { missionEvidenceCopy as copy } from "../../domain/missionEvidence.content";
import { documentOptions } from "../../domain/mission";
import { DocumentId, allClients, calendar } from "../../domain/mission";
import { h } from "vue";
export function MissionEvidence({ session, documentButton }) {
    const { chooseAction, changeField } = session;

    function exhibit(f) {
        const n = f.doc,
            k = f.view[n];
        const table = (headers, rows, active = -1) =>
            h("table", null, [
                h("thead", null, [h("tr", null, [headers.map((x) => h("th", null, [x]))])]),
                h("tbody", null, [
                    rows.map((r, j) =>
                        h(
                            "tr",
                            {
                                class: j === active ? "active10" : "",
                            },
                            [r.map((x) => h("td", null, [x]))],
                        ),
                    ),
                ]),
            ]);
        const controls = documentOptions[n].map((x, i) => documentButton("view", i, x, k === i));
        let view = "";
        if (n === DocumentId.measurements) {
            const points = [20.1, 19.8, 20.2, 20.1];
            view = [
                table(copy.measurementHeaders, copy.measurements, k),
                h(
                    "div",
                    {
                        class: "rule8",
                    },
                    [
                        h("i", {
                            style: {
                                left: Math.round(50 + (points[k] - 20) * 150) + "%",
                            },
                        }),
                    ],
                ),
                h(
                    "div",
                    {
                        class: "ends8",
                    },
                    [h("span", null, ["19,8"]), h("span", null, ["20,2"])],
                ),
                h("p", null, [copy.tolerance]),
            ];
        }
        if (n === DocumentId.drawing)
            view = [
                h(
                    "svg",
                    {
                        class: "plan10",
                        viewBox: "0 0 360 112",
                        role: "img",
                        "aria-label": copy.diagram + copy.revisions[k],
                    },
                    [
                        h(
                            "g",
                            {
                                stroke: "currentColor",
                                fill: "none",
                                "stroke-width": "1.5",
                            },
                            [
                                h("rect", {
                                    x: "45",
                                    y: "12",
                                    width: "270",
                                    height: "70",
                                    rx: "8",
                                }),
                                [67, 293, 180, 128].slice(0, k + 2).map((x) => [
                                    h("circle", {
                                        cx: x,
                                        cy: "47",
                                        r: "11",
                                    }),
                                    h("path", {
                                        d: "M" + (x - 15) + " 47h30M" + x + " 32v30",
                                    }),
                                ]),
                                h("path", {
                                    d: "M45 87v17m0-7h270m0-10v17",
                                }),
                            ],
                        ),
                        h(
                            "text",
                            {
                                x: "155",
                                y: "109",
                                fill: "currentColor",
                                "font-size": "11",
                            },
                            [copy.distance],
                        ),
                    ],
                ),
                table(copy.planHeaders, [
                    [copy.revisions[k], k === 2 ? copy.absent : copy.signed, copy.statuses[k]],
                ]),
                h("p", null, [copy.plate, k + 2, copy.holes]),
                table(copy.revisionHeaders, copy.changes, k),
                h("small", null, [copy.caption]),
            ];
        if (n === DocumentId.planning) {
            const days = copy.days,
                start = k ? f.start : 1,
                day = k ? f.testDay : calendar.monday;
            const choose = (label, attr, val, last) =>
                h("label", null, [
                    label,
                    h("select", { onChange: changeField, "data-time": attr }, [
                        days.slice(1, last).map((v, i) =>
                            h(
                                "option",
                                {
                                    value: i + 1,
                                    selected: val === i + 1,
                                },
                                [copy.availableDays[i]],
                            ),
                        ),
                    ]),
                ]);
            view = [
                h(
                    "div",
                    {
                        class: "gantt10",
                    },
                    [
                        days.map((day, i) =>
                            h(
                                "div",
                                {
                                    class: i > 0 && i < 4 ? "closed10" : "",
                                },
                                [
                                    day,
                                    h("b", null, [
                                        i === 0 ? copy.delivered : i < 4 ? copy.closed : copy.open,
                                    ]),
                                ],
                            ),
                        ),
                        h(
                            "strong",
                            {
                                style: {
                                    gridColumn: start + 1 + " / span 2",
                                },
                            },
                            [copy.assembly],
                        ),
                        h(
                            "strong",
                            {
                                style: {
                                    gridColumn: day + 1,
                                },
                            },
                            [copy.trials],
                        ),
                    ],
                ),
                h("p", null, [copy.delivery]),
                k
                    ? [
                          h(
                              "div",
                              {
                                  class: "fields11",
                              },
                              [choose(copy.start, "start", start, 5), choose(copy.trials, "testDay", day, 6)],
                          ),
                          h(
                              "p",
                              {
                                  role: "status",
                              },
                              [start < 4 ? copy.blocked : day !== 5 ? copy.competing : copy.confirmed],
                          ),
                      ]
                    : "",
            ];
        }
        if (n === DocumentId.incidents)
            view = [
                table(copy.incidentHeaders, copy.incidents.slice(0, k ? 2 : 3)),
                h("p", null, [copy.firstRequest]),
                k ? "" : h("p", null, [copy.nextRequest]),
            ];
        if (n === DocumentId.trial) {
            const value = k ? 3704 : 52,
                max = k ? 3600 : 55;
            view = [
                h("b", null, [k ? copy.totalCycle : copy.duration]),
                h(
                    "div",
                    {
                        class: "meter10",
                    },
                    [
                        h("i", {
                            style: {
                                width: (value / max) * 90 + "%",
                            },
                        }),
                    ],
                ),
                h("p", null, [k ? copy.total : copy.observed]),
            ];
        }
        if (n === DocumentId.trial && k)
            view = [
                view,
                [
                    h(
                        "div",
                        {
                            class: "bar11",
                        },
                        [h("span"), h("i"), h("b")],
                    ),
                    h("p", null, [copy.good, h("br"), copy.rejected, h("br"), copy.setup]),
                    h("strong", null, [copy.overrun]),
                ],
            ];
        if (n === DocumentId.application) view = renderHandoff(f, k);
        if (n === DocumentId.conditions)
            view = h(
                "div",
                {
                    class: "article10",
                },
                [
                    h("small", null, [copy.agreement, f.path ? "R-12" : "R-07", copy.article, k + 1]),
                    h("p", null, [[copy.both, f.path ? copy.storage : copy.warehouse, copy.startRule][k]]),
                ],
            );
        return [
            h(
                "div",
                {
                    class: "controls10",
                },
                [controls],
            ),
            h(
                "div",
                {
                    class: "paper10",
                    tabindex: "-1",
                },
                [view],
            ),
        ];
    }
    function renderHandoff(f, k) {
        const step = f.relays[k],
            ready = f.relays[0] === 3 && f.relays[1] === 3;
        let msg = h("h4", null, [copy.send, documentOptions[5][k]]);
        if (!f.fixed) {
            msg = [
                msg,
                k === 2
                    ? h("p", null, [copy.waiting])
                    : [
                          h("p", null, [
                              [copy.technician, copy.received, copy.lost, k ? copy.duplicate : copy.single][
                                  step
                              ],
                          ]),
                          step < 3
                              ? h(
                                    "button",
                                    { onClick: () => chooseAction({ flow: "1" }), "data-flow": "1" },
                                    [copy.steps[step]],
                                )
                              : "",
                      ],
            ];
            if (ready)
                msg = [
                    msg,
                    [
                        h("p", null, [copy.filter]),
                        h("button", { onClick: () => chooseAction({ fix: "1" }), "data-fix": "1" }, [
                            copy.apply,
                        ]),
                    ],
                ];
        } else {
            msg = [
                msg,
                [
                    h("p", null, [
                        copy.passed,
                        [0, 1, 2].filter((j) => f.verified & (1 << j)).length,
                        copy.screens,
                    ]),
                    f.verified & (1 << k)
                        ? h("p", null, [copy.protected])
                        : h("button", { onClick: () => chooseAction({ check: "1" }), "data-check": "1" }, [
                              copy.replay,
                          ]),
                ],
            ];
            if (f.verified === allClients)
                msg = [
                    msg,
                    f.extra
                        ? h("p", null, [copy.created])
                        : h("button", { onClick: () => chooseAction({ extra: "1" }), "data-extra": "1" }, [
                              copy.newRequest,
                          ]),
                ];
        }
        return msg;
    }

    return exhibit(session.currentMission());
}
