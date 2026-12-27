import { forecasts } from "../../domain/rules";
import { exerciseCopy as copy } from "../../domain/exercise.content";
import { h } from "vue";
import { flow, observation } from "./observation";
import TrialBench from "../components/TrialBench.vue";
export function renderExercise(session) {
    const {
        s,
        d,
        index,
        missions,
        teaching,
        skills8,
        scenes,
        reviews,
        workshopStories,
        results,
        progress,
        report,
        count,
        outcome,
        challengeMode,
        saved,
        enough,
        routeFor,
    } = session;
    const locked = challengeMode && !enough();
    const bench = () => (s.m < 0 ? null : h(TrialBench));
    const rApproval = reviews[index];
    const draftMissing = index === 5 && s.draft != null && !s.draft.trim();

    function documents() {
        return h(
            "details",
            {
                class: "evidence",
                open: true,
            },
            [
                h("summary", null, [copy.evidence]),
                h("p", null, [h("b", null, [copy.customer]), h("br"), copy.need]),
                h("p", null, [h("b", null, [copy.specification]), h("br"), copy.cycle]),
                h("p", null, [h("b", null, [copy.supplier]), h("br"), copy.report]),
            ],
        );
    }

    function acceptanceKey() {
        return h(
            "details",
            {
                class: "evidence",
            },
            [h("summary", null, [copy.reading]), h("p", null, [copy.interpretation])],
        );
    }

    function pick(group, items, chosen) {
        return h(
            "div",
            {
                class: "picks",
            },
            [
                items.map((item, k) => {
                    const [name, desc] = Array.isArray(item) ? item : [item];
                    return h(
                        "button",
                        {
                            onClick: () => session.choose({ group: group, value: k }),
                            disabled: group === "h" && locked,
                            class: "choice",
                            "data-group": group,
                            "data-value": k,
                            "aria-pressed": k === chosen,
                        },
                        [
                            h(
                                "span",
                                {
                                    class: "letter",
                                },
                                [String.fromCharCode(65 + k)],
                            ),
                            h("span", null, [name, desc ? h("small", null, [desc]) : ""]),
                        ],
                    );
                }),
            ],
        );
    }

    function cmd(id, label, primary = false, disabled = false) {
        if (["target", "bench"].includes(id) && draftMissing) disabled = true;
        if (id === "start" && index === 5 && (s.seen !== 3 || s.adopt !== 1)) disabled = true;
        if (id === "award" && s.approval !== rApproval[3]) disabled = true;
        if (locked && ["probe", "build"].includes(id)) disabled = true;
        return h(
            "button",
            {
                onClick: () => session.choose({ cmd: id }),
                "data-cmd": id,
                class: primary ? "primary" : "ghost",
                disabled,
            },
            [
                label,
                primary
                    ? h(
                          "b",
                          {
                              "aria-hidden": true,
                          },
                          " →",
                      )
                    : null,
            ],
        );
    }
    const actions = (left, right) =>
        h(
            "div",
            {
                class: "buttons",
            },
            [left, right],
        );
    const textBox = (label, content) =>
        h(
            "div",
            {
                class: "note",
            },
            [h("small", null, [label]), content],
        );

    function game() {
        const m = missions[index];
        const hint = s.hint ? textBox(copy.clue, m.brief) : cmd("hint", copy.challengeHint);
        if (s.won) {
            const next = saved.findIndex((x) => !x.won);
            return [
                h(
                    "div",
                    {
                        class: "prize",
                    },
                    [
                        h(
                            "span",
                            {
                                class: "medal",
                            },
                            ["✓"],
                        ),
                        h("small", null, [copy.badge, m.badge]),
                        h("h3", null, [next === -1 ? copy.allDone : copy.completed]),
                        h("p", null, [d.tests.length + copy.preserved]),
                    ],
                ),
                h(
                    "button",
                    {
                        class: "primary showCube8",
                        onClick: () => session.openCube(false),
                    },
                    session.allBadges() ? copy.explore : copy.face + skills8[index],
                ),
                textBox(copy.retain, m.retain),
                h("h3", null, [copy.team]),
                h("p", null, [m.messages[m.answer]]),
                h("h3", null, [copy.verify]),
                h("p", null, [m.next]),
                next === -1
                    ? h(
                          "div",
                          {
                              class: "decision",
                          },
                          [
                              h("strong", null, [session.totalCases + copy.validated]),
                              h("p", null, [copy.summary]),
                          ],
                      )
                    : "",
                actions(
                    cmd("journal", copy.notebook),
                    cmd(next === -1 ? "again" : "next", next === -1 ? copy.replay : copy.next, true),
                ),
            ];
        }
        if (s.stage === 0)
            return [
                textBox(copy.constraint, m.field),
                challengeMode ? hint : h("p", null, [m.brief]),
                h("h3", null, [copy.expected]),
                pick("expect", m.expected, s.expect),
                s.feedback
                    ? h(
                          "p",
                          {
                              class: "warn",
                              role: "status",
                          },
                          [s.feedback],
                      )
                    : "",
                actions(cmd("baseline", copy.review), cmd("target", copy.check, true, s.expect < 0)),
            ];
        if (s.stage === 1)
            return [
                h("p", null, [m.field]),
                textBox(copy.criterion, m.sample + " → " + m.goal),
                index === 4 ? h("h3", null, [copy.rule]) : h("h3", null, [copy.change]),
                pick("patch", m.choices, s.patch),
                hint,
                actions(
                    cmd("field", copy.needBack),
                    cmd("bench", copy.replayTests + (d.tests.length + 1) + copy.tests, true, s.patch < 0),
                ),
            ];
        const r = report();
        if (s.stage === 2)
            return [
                textBox(copy.extra, m.sample),
                h(
                    "div",
                    {
                        class: "decision",
                    },
                    [
                        h(
                            "small",
                            {
                                class: r.pass ? "good" : "orange",
                            },
                            [r.pass ? d.tests.length + 1 + copy.passed : copy.revise],
                        ),
                        h("strong", null, [copy.expectedLabel, m.goal]),
                        h("strong", null, [copy.actual, r.actual]),
                        h("p", null, [m.trace[s.trial]]),
                    ],
                ),
                h("p", null, [d.tests.length - r.lost.length, "/" + d.tests.length + copy.maintained]),
                r.lost.length
                    ? h(
                          "details",
                          {
                              open: true,
                          },
                          [
                              h(
                                  "summary",
                                  {
                                      class: "regressions",
                                  },
                                  [copy.regressions],
                              ),
                              r.lost.map((t) =>
                                  h("p", null, [t.name, " · ", t.expected, " → ", m.simulate(s.trial, t)]),
                              ),
                          ],
                      )
                    : "",
                actions(
                    cmd("field", copy.criterionBack),
                    cmd(r.pass ? "handoff" : "repair", r.pass ? copy.adapt : copy.edit, true),
                ),
            ];
        return [
            h("p", null, [m.trace[s.trial]]),
            h("h3", null, [copy.explain]),
            pick("message", m.messages, s.message),
            s.feedback
                ? h(
                      "p",
                      {
                          class: "warn",
                          role: "status",
                      },
                      [s.feedback],
                  )
                : "",
            h("h3", null, [copy.beforeDecision]),
            pick("approval", rApproval.slice(0, 2), s.approval),
            h(
                "p",
                {
                    class: "hint",
                    role: "status",
                },
                [
                    s.approval == null
                        ? copy.choose
                        : (s.approval === rApproval[3] ? "✓ " : copy.reviewLabel) + rApproval[2],
                ],
            ),
            actions(cmd("backtest", copy.trialsBack), cmd("award", copy.approve, true, s.message < 0)),
        ];
    }

    function journal() {
        return [
            h("p", null, [copy.record]),
            saved.map((state, i) =>
                h(
                    "div",
                    {
                        class: "decision",
                    },
                    [
                        h(
                            "small",
                            {
                                class: state.won ? "good" : "blue",
                            },
                            [state.won ? "✓ " : "", missions[i].badge],
                        ),
                        h("p", null, [
                            state.won ? missions[i].retain : state.done ? copy.first : copy.unfinished,
                        ]),
                        h(
                            "p",
                            {
                                class: "hint",
                            },
                            [state.log.length, copy.prototypes, state.attempts, copy.challengeTests],
                        ),
                    ],
                ),
            ),
            cmd("closeJournal", copy.resume, true),
        ];
    }

    function plan() {
        const tested = s.evidence,
            correct = s.h === d.cause;
        return [
            h(
                "div",
                {
                    class: "person7",
                },
                [scenes[index][0]],
            ),
            h("p", null, [teaching[index].story]),
            !progress() && !s.evidence && !challengeMode ? introGuide(index) : "",
            textBox(copy.field, teaching[index].ask),
            index === 4
                ? documents()
                : h(
                      "details",
                      {
                          class: "evidence",
                      },
                      [
                          h("summary", null, [copy.watch]),
                          h("p", null, ["« ", d.quote, " »"]),
                          h("p", null, [d.need]),
                      ],
                  ),
            observation(session),
            h("h3", null, [workshopStories[index].question]),
            pick(
                "h",
                d.hyp.map((x) => x[0]),
                s.h,
            ),
            tested
                ? h(
                      "div",
                      {
                          class: "decision",
                          role: "status",
                      },
                      [
                          h(
                              "small",
                              {
                                  class: correct ? "good" : "orange",
                              },
                              [correct ? copy.explanation : copy.alternative],
                          ),
                          h("p", null, [d.hyp[s.h][1]]),
                      ],
                  )
                : "",
            actions(
                h("small", null, [tested ? copy.changeChoice : copy.chooseOption]),
                tested
                    ? cmd("build", index === 4 ? copy.prepare : copy.trySolution, true)
                    : cmd("probe", copy.checkAnswer, true, s.h < 0),
            ),
        ];
    }

    function build() {
        return [
            h("p", null, [workshopStories[index].bridge]),
            h("h3", null, [copy.solution]),
            pick("m", d.solutions, s.m),
            bench(),
            h("h3", null, [copy.forecast]),
            pick("p", forecasts, s.p),
            h(
                "p",
                {
                    class: "hint",
                },
                [copy.protocol],
            ),
            actions(
                cmd("plan", copy.diagnostic),
                cmd("run", copy.run(d.tests.length), true, s.m < 0 || s.p < 0),
            ),
        ];
    }

    function check() {
        const turn = s.log.at(-1),
            rows = results(turn.m),
            score = count(rows),
            reg = rows.filter((r) => r.reg).length;
        const bad = rows.find((r) => r.reg) || rows.find((r) => !r.ok);
        return [
            s.log.length > 1
                ? h(
                      "p",
                      {
                          class: "hint",
                      },
                      [copy.previous, count(results(s.log.at(-2).m)), "/" + d.tests.length + copy.columns],
                  )
                : "",
            h("p", null, [h("b", null, [d.solutions[turn.m][0]])]),
            h(
                "p",
                {
                    class: "hint",
                },
                [copy.prediction, forecasts[turn.p]],
            ),
            h(
                "div",
                {
                    class: "summary",
                },
                [
                    h(
                        "span",
                        {
                            class: turn.p === outcome(rows) ? "good" : "orange",
                        },
                        [turn.p === outcome(rows) ? copy.confirmed : copy.reconsider],
                    ),
                    h("span", null, [rows.filter((r) => r.fixed).length, copy.fixed, reg, copy.broken]),
                ],
            ),
            index === 4 ? acceptanceKey() : "",
            h(
                "div",
                {
                    class: "testlist",
                },
                [
                    h(
                        "div",
                        {
                            class: "testhead",
                        },
                        [
                            h("span", null, [copy.trial]),
                            h("span", null, [copy.before]),
                            h("span", null, [copy.after]),
                            h("span", null, [copy.target]),
                        ],
                    ),
                    rows.map((r) => [
                        r.i === 6
                            ? h(
                                  "small",
                                  {
                                      class: "extra",
                                  },
                                  [copy.examples],
                              )
                            : "",
                        h(
                            "details",
                            {
                                open: r === bad,
                            },
                            [
                                h("summary", null, [
                                    h("span", null, [r.name]),
                                    h("span", null, [r.base]),
                                    h(
                                        "span",
                                        {
                                            class: r.ok ? "good" : "orange",
                                        },
                                        [r.ok ? "✓ " : "✕ ", r.actual],
                                    ),
                                    h("span", null, [r.expected]),
                                ]),
                                h("p", null, [
                                    h("b", null, [
                                        r.reg
                                            ? copy.regression
                                            : r.fixed
                                              ? copy.corrected
                                              : r.ok
                                                ? copy.preservedCase
                                                : copy.persistent,
                                    ]),
                                    " · ",
                                    r.trace,
                                ]),
                            ],
                        ),
                    ]),
                ],
            ),
            h(
                "p",
                {
                    class: "hint",
                },
                [copy.inspect],
            ),
            actions(
                cmd("edit", index === 4 ? copy.protocolBack : copy.prototypeBack),
                cmd("review", copy.decide, true),
            ),
        ];
    }

    function act() {
        const turn = s.log.at(-1),
            rows = results(turn.m),
            bad = rows.find((r) => r.reg) || rows.find((r) => !r.ok);
        const problem = bad
            ? "« " +
              bad.name +
              copy.gives +
              bad.actual.toLowerCase() +
              copy.instead +
              bad.expected.toLowerCase() +
              "."
            : copy.passedAll;
        const trail = h(
            "div",
            {
                class: "log",
            },
            [
                s.log.map((t, i) =>
                    h(
                        "span",
                        {
                            class: "mono",
                        },
                        ["C", i + 1, " · ", count(results(t.m)), "/" + d.tests.length],
                    ),
                ),
            ],
        );
        if (s.done)
            return [
                h(
                    "div",
                    {
                        class: "decision",
                    },
                    [
                        h(
                            "small",
                            {
                                class: "good",
                            },
                            [d.tests.length + copy.successCount],
                        ),
                        h("strong", null, [d.solutions[turn.m][0]]),
                        h("p", null, [d.reason[d.why]]),
                        h("p", null, [copy.discovery]),
                    ],
                ),
                trail,
                index === 4 ? h("h3", null, [copy.meeting]) : h("h3", null, [copy.interface]),
                h("p", null, [d.loop]),
                h(
                    "div",
                    {
                        class: "chips",
                    },
                    [cmd("plain", copy.initial), cmd("clear", copy.improved)],
                ),
                h(
                    "div",
                    {
                        class: "note",
                        role: "status",
                    },
                    [d.ux[+s.ux]],
                ),
                h(
                    "p",
                    {
                        class: "hint",
                    },
                    [copy.changeImpact],
                ),
                h("h3", null, [copy.nextTrial]),
                h("p", null, [d.next]),
                index === 5 ? tablet() : "",
                actions(cmd("check", copy.trialsBack), cmd("start", copy.unlock, true)),
            ];
        return [
            h("p", null, [problem]),
            trail,
            bad
                ? [
                      h("h3", null, [copy.decision]),
                      h("p", null, [copy.partial]),
                      h(
                          "div",
                          {
                              class: "picks",
                          },
                          [cmd("keep", copy.accept), cmd("retry", copy.reviseDecision, true)],
                      ),
                  ]
                : turn.h !== d.cause
                  ? [textBox(copy.diagnosis, copy.result), cmd("retry", copy.retry, true)]
                  : [h("h3", null, [copy.why]), pick("reason", d.reason, s.reason)],
            s.feedback
                ? h(
                      "p",
                      {
                          role: "status",
                          class: "warn",
                      },
                      [s.feedback],
                  )
                : "",
            actions(
                cmd("check", copy.trialsBack),
                !bad && turn.h === d.cause
                    ? cmd("confirm", copy.validate, true, s.reason < 0)
                    : h("small", null, [copy.round, s.log.length]),
            ),
        ];
    }

    function introGuide(index) {
        const hints = copy.hints;
        return h(
            "details",
            {
                class: "workshop-hint",
            },
            [h("summary", null, [copy.help]), h("p", null, [hints[index]]), h("p", null, [copy.early])],
        );
    }

    function labBox(title, content) {
        return h(
            "section",
            {
                class: "work",
            },
            [h("small", null, [title]), content],
        );
    }

    function switches(labels, value, name) {
        return h(
            "div",
            {
                class: "switch7",
            },
            [
                labels.map((x, i) =>
                    h(
                        "button",
                        {
                            onClick: () => session.choose({ [name]: i }),
                            type: "button",
                            ["data-" + name]: i,
                            "aria-pressed": value === i,
                        },
                        [x],
                    ),
                ),
            ],
        );
    }

    function tablet() {
        const mode = session.s.log.at(-1).m;
        const shared = mode === 1;
        return labBox(copy.evolution, [
            h("p", null, [copy.alternatives]),
            switches(copy.strategies, session.s.arch ?? -1, "arch"),
            h(
                "div",
                {
                    id: "tablet7",
                    "aria-live": "polite",
                },
                [
                    session.s.arch == null
                        ? copy.initialChoice + (shared ? copy.shared : copy.separate) + copy.compare
                        : [
                              flow(routeFor, session.s.arch ? 1 : 3, "PC-17", copy.tablet),
                              h("p", null, [session.s.arch ? copy.rejected : copy.accepted]),
                          ],
                ],
            ),
            h("p", null, [copy.strategy]),
            switches(copy.options, session.s.adopt ?? -1, "adopt"),
            h(
                "div",
                {
                    role: "status",
                },
                [
                    session.s.adopt === 0
                        ? copy.feedback
                        : session.s.adopt === 1 && session.s.seen === 3
                          ? copy.adopted
                          : session.s.seen !== 3
                            ? copy.compareBoth
                            : copy.selectOne,
                ],
            ),
        ]);
    }
    return s.journal ? journal() : s.field ? game() : [plan, build, check, act][s.step]();
}
