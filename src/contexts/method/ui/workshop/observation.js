import { observationCopy as copy } from "../../domain/observation.content";
import { h } from "vue";
export function flow(routeFor, mode, id, view) {
    const state = routeFor(mode, id, view);
    const history = view === copy.history;
    const correct = state.shown === (history || !state.archived);
    return [
        h(
            "div",
            {
                class: "flow7",
            },
            [
                h("b", null, [
                    view === copy.web ? copy.desktop : view === copy.mobile ? copy.phone : view,
                    h("em", null, [history ? copy.reread : copy.choose]),
                ]),
                h("span", null, ["⇄"]),
                h("b", null, [
                    copy.server,
                    h("em", null, [state.sent ? copy.sends : copy.excludes, " ", id]),
                ]),
                h("span", null, ["→"]),
                h(
                    "b",
                    {
                        class: correct ? "good" : "orange",
                    },
                    [
                        copy.screen,
                        h("em", null, [
                            state.shown ? copy.visible : copy.absent,
                            correct ? " ✓" : copy.multiply,
                        ]),
                    ],
                ),
            ],
        ),
        h(
            "div",
            {
                class: "hint",
            },
            [history ? copy.archived : state.archived ? copy.exclude : copy.include],
        ),
    ];
}
export function observation(session) {
    const { index, s, goals8, enough, batchTime, clockLabel, challengeMode, routeFor } = session;
    const k = s.action ?? -1;

    function reading() {
        const display = (msg) => msg;
        const days = s.days || [];
        if (k < 0) return display(copy.situations[session.index]);
        if (session.index === 0) {
            const x = copy.samples[k];
            return display([
                copy.keyboard,
                session.d.run(-1, x, 0)[0],
                h("br"),
                copy.file,
                session.d.run(-1, x, 1)[0],
                h("br"),
                copy.actual,
                k === 2 ? copy.outside : copy.inside,
            ]);
        } else if (session.index === 1) {
            return display([copy.plans[k], h("br"), copy.print, session.d.run(-1, "DC", "C")[0]]);
        } else if (session.index === 2) {
            return display([
                k < 2 ? copy.closed : "",
                days.length,
                copy.days,
                days.length === 2 ? copy.finish + (days[1] === 3 ? "mardi" : "mercredi") : copy.select,
                h("br"),
                copy.schedule,
            ]);
        } else if (session.index === 3) {
            const keys = session.s.orders || "";
            return display(
                !keys
                    ? copy.click
                    : [
                          copy.submissions,
                          [...keys].join(" → "),
                          h("br"),
                          copy.records,
                          keys.length,
                          copy.purchases,
                          new Set(keys).size,
                          keys.length > new Set(keys).size ? copy.duplicate : "",
                      ],
            );
        } else if (session.index === 4) {
            const setup = [480, 300, 480][k],
                scrap = [2, 2, 0][k],
                t = session.batchTime(52, setup, scrap);
            return display([
                60,
                scrap,
                copy.cycle,
                setup,
                copy.seconds,
                session.clockLabel(t),
                h("br"),
                copy.within,
                t > 3600 ? copy.late + (t - 3600) + copy.unit : copy.onTime,
            ]);
        } else return display(flow(routeFor, -1, "PC-17", copy.clients[k]));
    }
    let html = "";
    if (index === 0) {
        const v = [45, 45, 92][k] ?? 45;
        html = [
            h(
                "div",
                {
                    class: "rule8",
                },
                [
                    h("i", {
                        style: {
                            left: v + "%",
                        },
                    }),
                ],
            ),
            h(
                "div",
                {
                    class: "ends8",
                },
                [h("span", null, [copy.lower]), h("span", null, [copy.upper])],
            ),
            h("small", null, [copy.zone]),
        ];
    }
    if (index === 1) {
        html = h(
            "div",
            {
                class: "plans8",
            },
            [
                copy.revisions.map((l, i) =>
                    h(
                        "div",
                        {
                            class: k === i ? "open8" : "",
                        },
                        [
                            h(
                                "svg",
                                {
                                    viewBox: "0 0 90 45",
                                },
                                [
                                    h("rect", {
                                        x: "7",
                                        y: "6",
                                        width: "76",
                                        height: "32",
                                        fill: "none",
                                        stroke: "currentColor",
                                    }),
                                    [18, 63, 40].slice(0, i + 1).map((x) =>
                                        h("circle", {
                                            cx: x,
                                            cy: "22",
                                            r: "6",
                                            fill: "none",
                                            stroke: "currentColor",
                                        }),
                                    ),
                                ],
                            ),
                            h("b", null, [l, " · ", copy.statuses[i]]),
                        ],
                    ),
                ),
            ],
        );
        if (k >= 0) html = [html, h("p", null, [copy.drawing, copy.versions[k]])];
    }
    if (index === 2) {
        html = [
            h(
                "div",
                {
                    class: "week8",
                },
                [
                    copy.weekdays.map((l, i) =>
                        h("b", null, [
                            l,
                            h("em", null, [
                                !i
                                    ? copy.delivered
                                    : i < 3
                                      ? copy.unavailable
                                      : s.days?.includes(i - 1)
                                        ? copy.assembly
                                        : copy.free,
                            ]),
                        ]),
                    ),
                ],
            ),
            h("p", null, [
                copy.technician,
                s.days?.length === 2
                    ? copy.possible + (s.days[1] === 3 ? "mardi" : "mercredi") + copy.evening
                    : copy.prepare,
            ]),
        ];
    }
    if (index === 3) {
        const keys = s.orders || "";
        html = [
            h(
                "div",
                {
                    class: "receipts8",
                },
                [
                    keys
                        ? [...keys].map((x, i) => h("span", null, [copy.order, x, copy.reference, 42 + i]))
                        : copy.none,
                ],
            ),
            h("small", null, [copy.same]),
        ];
    }
    if (index === 4) {
        const time = batchTime(52, [480, 300, 480][k] ?? 480, [2, 2, 0][k] ?? 2);
        html = [
            h(
                "div",
                {
                    class: "timing8",
                },
                [
                    h("i", {
                        style: {
                            width: time / 39 + "%",
                            background: time > 3600 ? "#ffa859" : "#6fe1bb",
                        },
                    }),
                ],
            ),
            h(
                "div",
                {
                    class: "ends8",
                },
                [h("span", null, [clockLabel(time)]), h("span", null, [copy.marker])],
            ),
        ];
    }
    if (index === 5)
        html = h(
            "div",
            {
                class: "devices8",
            },
            [h("span", null, [copy.retired]), h("span", null, [copy.broken]), h("span", null, [copy.active])],
        );
    const opts = session.scenes[index][3].split("|");
    return h(
        "section",
        {
            class: "work",
        },
        [
            h("small", copy.observe),
            h(
                "div",
                {
                    class: "switch7",
                },
                opts.map((x, i) =>
                    h(
                        "button",
                        {
                            onClick: () => session.choose({ action: i }),
                            "data-action": i,
                            "aria-pressed": index === 2 && i > 1 ? !!s.days?.includes(i) : k === i,
                            disabled: index === 3 && (i === 0 ? !!s.orders : i !== 3 && !s.orders),
                        },
                        x,
                    ),
                ),
            ),
            h(
                "div",
                {
                    id: "visual8",
                },
                [html],
            ),
            h(
                "output",
                {
                    id: "result7",
                    "aria-live": "polite",
                },
                [reading()],
            ),
            h(
                "p",
                {
                    id: "gate8",
                    role: "status",
                },
                challengeMode && !enough()
                    ? copy.challenge + goals8[index]
                    : enough()
                      ? copy.complete
                      : copy.attempt + goals8[index],
            ),
        ],
    );
}
