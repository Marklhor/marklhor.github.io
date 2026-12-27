import { pilotCopy as copy } from "../../domain/pilot.content";
import { createPilotController } from "../../application/pilotController";
import { baselineDay, percentage, surveyPolicy, reviewDay } from "../../domain/rules";
import { h } from "vue";
import { InterventionLab } from "../../domain/simulation";
import { fieldNotes } from "../../domain/labCopy";
import { LabCopy } from "../../domain/labCopy";
export function createPilot(session) {
    const InterventionView = (() => {
        const { Step, rules, devices, faults, simulate, lastRun, ready, survey, rewards } = InterventionLab;
        const references = copy.references;
        const files = copy.files;
        const button = (key, label, disabled = false) =>
            h(
                "button",
                {
                    onClick: () => session.chooseAction({ pilotAction: String(key) }),
                    "data-pilot-action": key,
                    disabled: disabled,
                },
                [label],
            );
        const call = (key, label, disabled = false) =>
            h(
                "button",
                {
                    onClick: () => session.chooseAction({ pilotAction: String(key) }),
                    class: "primary",
                    "data-pilot-action": key,
                    disabled: disabled,
                },
                [label],
            );
        const panel = (content) =>
            h(
                "div",
                {
                    class: "goals13",
                },
                [content],
            );
        const chips = (values) =>
            values.map((v) =>
                h(
                    "span",
                    {
                        class: "medal",
                    },
                    [v],
                ),
            );
        const headings = copy.headings;
        const cycle = copy.cycle;
        const legend = copy.filesNotice;

        function preview(state) {
            const c = state.config;
            const message = c.hint ? copy.request : copy.lost;
            return h(
                "div",
                {
                    class: "goals13 " + (c.accessible ? "largeRef" : ""),
                },
                [
                    h("small", null, [copy.preview]),
                    h("p", null, [copy.device, h("b", null, ["P-021"])]),
                    h("p", null, [
                        copy.summary,
                        c.shared ? copy.linked : c.refresh ? copy.refreshed : copy.copied,
                    ]),
                    c.confirm ? h("p", null, [copy.confirmation]) : h("p", null, [copy.save]),
                    c.receiptVisible ? h("p", null, [copy.visible]) : h("p", null, [copy.hidden]),
                    button("cut", state.cut ? copy.reconnect : copy.disconnect),
                    state.cut
                        ? h(
                              "p",
                              {
                                  role: "status",
                              },
                              [message],
                          )
                        : "",
                ],
            );
        }

        function build(state) {
            return [
                state.requirement ? panel(fieldNotes.criteria[state.requirement]) : "",
                h("p", null, [copy.quote]),
                h(
                    "div",
                    {
                        class: "configLab",
                    },
                    [
                        Object.entries(rules).map(([key, title]) =>
                            h(
                                "button",
                                {
                                    onClick: () => session.chooseAction({ rule: String(key) }),
                                    "aria-pressed": state.config[key],
                                    "data-rule": key,
                                },
                                [state.config[key] ? "✓ " : "＋ ", title],
                            ),
                        ),
                    ],
                ),
                preview(state),
                call("prototype", copy.prototype),
            ];
        }

        function timing(name, title, value, min) {
            return h("label", null, [
                title,
                h("input", {
                    onInput: session.InterventionController.rangeInput,
                    type: "range",
                    min: min,
                    max: "1800",
                    step: "50",
                    "data-time-lab": name,
                    value: value,
                }),
                h("output", null, [value, copy.milliseconds]),
            ]);
        }
        const revision = (id, version) => references[id] + (version === 2 ? copy.corrected : copy.initial);

        function detail(row) {
            return [
                copy.expected,
                revision(row.target, row.expectedRevision),
                h("br"),
                copy.shown,
                revision(row.displayed, row.actualRevision),
            ];
        }

        function timeline(config, test) {
            const result = simulate(config, test);
            const { first, gap, next, scenario } = test;
            const { start, target, ignored } = result;
            const flow = (name, delay, duration, back) =>
                h(
                    "div",
                    {
                        class: "trackLab",
                    },
                    [
                        h("span", null, [name]),
                        h("i", {
                            class: back ? "reverseLab" : "",
                            style: {
                                "--wait": delay + "ms",
                                "--travel": duration + "ms",
                            },
                        }),
                    ],
                );
            const exchange = (id, startTime, latency) => [
                flow(copy.demand + id, startTime, latency / 2, false),
                flow(
                    copy.response + id + " · " + (startTime + latency) + copy.milliseconds,
                    startTime + latency / 2,
                    latency / 2,
                    true,
                ),
            ];
            const other = 1 - start;
            const edit = scenario === InterventionLab.Scenario.editInPlace;
            const packets = [
                exchange(files[start], 0, first),
                edit ? "" : exchange(files[other], gap, next),
                scenario === 1 ? exchange(files[start] + copy.fixed, 2 * gap, next) : "",
            ];
            const verdict = result.problems.length
                ? h(
                      "p",
                      {
                          role: "alert",
                      },
                      [copy.issue],
                  )
                : h("p", null, [copy.pass]);
            return h(
                "div",
                {
                    class: "flowLab",
                },
                [
                    h("header", null, [h("b", null, [copy.screen]), h("b", null, [copy.server])]),
                    packets,
                    h("p", null, [
                        edit
                            ? copy.edit
                            : first > result.arrival
                              ? copy.first + (ignored ? copy.ignored : copy.applied)
                              : copy.latest,
                    ]),
                    verdict,
                    h("b", null, [detail(result)]),
                    h("p", null, [copy.retry, config.unique ? copy.found : copy.duplicate, copy.newRequest]),
                ],
            );
        }

        function testTitle(test) {
            const from = test.reverse ? "B" : "A",
                to = test.reverse ? "A" : "B";
            return (
                devices[test.device] +
                " · " +
                (test.scenario === 2
                    ? from + copy.changed
                    : from +
                      " → " +
                      to +
                      (test.scenario === 1 ? " → " + from : "") +
                      " · " +
                      test.first +
                      " / " +
                      test.gap +
                      " / " +
                      test.next +
                      copy.milliseconds)
            );
        }

        function bench(state) {
            const test = state.custom;
            return [
                h("h4", null, [copy.objective]),
                session.renderChoices("scenario", LabCopy.scenarios, test.scenario),
                panel(copy.prompts[test.scenario]),
                session.renderChoices("labdevice", devices, test.device),
                button("direction", test.reverse ? copy.reverse : copy.normal),
                test.scenario === 2
                    ? ""
                    : [
                          h("p", null, [copy.timing]),
                          h(
                              "div",
                              {
                                  class: "slidersLab",
                              },
                              [
                                  timing("first", copy.firstDelay, test.first, 50),
                                  timing("gap", copy.between, test.gap, 50),
                                  timing("next", copy.following, test.next, 50),
                              ],
                          ),
                      ],
                call("run", copy.trace),
                " ",
                button("save", copy.retain),
                state.last ? timeline(state.config, state.last) : "",
                state.saved.length
                    ? [
                          h("h4", null, [copy.manual]),
                          state.saved.map((item, i) => button("replay-" + i, testTitle(item))),
                      ]
                    : "",
            ];
        }

        function check(state) {
            const run = lastRun(state);
            let html = [
                bench(state),
                h("h4", null, [copy.requirement]),
                h("p", null, [copy.devices]),
                call("suite", copy.run + InterventionLab.testPlan(state).length + copy.tests),
            ];
            if (!run)
                return [
                    html,
                    state.observations.length ? panel(copy.continue) : "",
                    " ",
                    button("revise", copy.editSolution),
                ];
            let summary = [
                h("h4", null, [run.passed, " / ", run.total, copy.passed]),
                h(
                    "details",
                    {
                        class: "hist13",
                    },
                    [
                        h("summary", null, [copy.compare]),
                        run.rows.map((row, i) =>
                            h("p", null, [
                                h("b", null, [i + 1, " · ", testTitle(row.test)]),
                                h("br"),
                                detail(row),
                                h("br"),
                                row.faults.map((id) => Object.values(faults)[id]).join(" ") || copy.compliant,
                            ]),
                        ),
                    ],
                ),
            ];
            if (run.faults.length) {
                summary = [
                    summary,
                    [
                        h("p", null, [copy.blocked]),
                        h(
                            "div",
                            {
                                class: "pick12",
                            },
                            [
                                run.rows.map((row, i) =>
                                    row.faults.length
                                        ? h(
                                              "button",
                                              {
                                                  onClick: () => session.chooseAction({ row: String(i) }),
                                                  "data-row": i,
                                                  "aria-pressed": state.evidence === i,
                                              },
                                              [copy.trial, i + 1, " · ", testTitle(row.test)],
                                          )
                                        : "",
                                ),
                            ],
                        ),
                    ],
                ];
                if (state.evidence >= 0)
                    summary = [
                        summary,
                        [
                            panel(detail(run.rows[state.evidence])),
                            h("h4", null, [copy.defect]),
                            session.renderChoices("labcause", Object.values(faults), state.reason),
                        ],
                    ];
                if (InterventionLab.diagnosisMatches(state))
                    summary = [
                        summary,
                        [
                            panel("✓ " + LabCopy.tips[state.reason]),
                            state.blocked.some(
                                (b) =>
                                    b.series === state.attempts.length &&
                                    b.row === state.evidence &&
                                    b.fault === state.reason,
                            )
                                ? h(
                                      "p",
                                      {
                                          role: "status",
                                      },
                                      [copy.decision],
                                  )
                                : button("block", copy.suspend),
                        ],
                    ];
            } else summary = [summary, [panel(copy.cases), call("accept", copy.try)]];
            return [
                html,
                h(
                    "div",
                    {
                        id: "testSummary",
                        tabindex: "-1",
                    },
                    [summary],
                ),
                button("revise", copy.editSolution),
            ];
        }

        function report(state) {
            const count = state.score;
            const passed = InterventionLab.canDeploy(state);
            return [
                h("p", null, [copy.survey]),
                h(
                    "div",
                    {
                        class: "compare13",
                    },
                    [
                        h("b", null, [copy.metric]),
                        h("b", null, [copy.baselineDay(baselineDay)]),
                        h("b", null, [copy.day, InterventionLab.surveyDay(state)]),
                        [
                            copy.entries,
                            "3",
                            "1",
                            copy.satisfied,
                            surveyPolicy.baselineCount + "/" + surveyPolicy.sampleSize,
                            count + "/" + surveyPolicy.sampleSize,
                            copy.target(percentage(surveyPolicy.targetCount)),
                            copy.baseline(percentage(surveyPolicy.baselineCount)),
                            2 * count + " %",
                            copy.validated,
                            "3/3",
                            "3/3",
                            copy.throughput,
                            "62",
                            "62",
                            copy.setup,
                            copy.duration,
                            copy.duration,
                            copy.errors,
                            "0",
                            "0",
                        ].map((x) => h("span", null, [x])),
                    ],
                ),
                panel(
                    surveyPolicy.baselineCount +
                        copy.satisfiedCount +
                        survey(state)
                            .gains.map(([label, value]) => label + " +" + value)
                            .join(" · ") +
                        copy.evolution +
                        percentage(count - surveyPolicy.baselineCount) +
                        copy.points,
                ),
                state.archived.length
                    ? h("p", null, [
                          copy.previous,
                          state.archived
                              .map((n, i) => copy.day + reviewDay(i) + " · " + percentage(n) + " %")
                              .join(" → "),
                      ])
                    : "",
                state.phase === Step.measure
                    ? call("assess", copy.compareBaseline)
                    : state.phase === Step.decide
                      ? [
                            h("p", null, [
                                passed
                                    ? copy.reached
                                    : copy.missing +
                                      surveyPolicy.targetCount +
                                      copy.of +
                                      surveyPolicy.sampleSize +
                                      copy.learn,
                            ]),
                            button("revise", copy.improve),
                            " ",
                            consult(state),
                            " ",
                            call("standard", copy.deploy, !passed),
                        ]
                      : [
                            panel([
                                h("b", null, [
                                    copy.validatedCycle,
                                    surveyPolicy.sampleSize - count,
                                    copy.remaining,
                                ]),
                                h("p", null, [copy.which]),
                            ]),
                            state.saved.map((test, i) =>
                                InterventionLab.meaningful(state, i)
                                    ? button(
                                          "retain-" + i,
                                          (state.retained === i ? copy.retained : copy.keep) +
                                              testTitle(test),
                                      )
                                    : "",
                            ),
                            h("p", null, [copy.choose]),
                            session.renderChoices(
                                "labpriority",
                                session.followUpTopics.map((item) => item[1]),
                                state.priority,
                            ),
                            state.priority >= 0 ? panel(session.followUpTopics[state.priority][2]) : "",
                        ],
            ];
        }

        function consult(state) {
            if (!state.consult) return button("interview", copy.revisit);
            return panel([
                h("h4", null, [copy.ask]),
                h(
                    "p",
                    {
                        role: "status",
                    },
                    [copy.concerns],
                ),
                fieldNotes.replies.map(([action, label, quote, cost]) => [
                    h("p", null, [quote, " ", cost]),
                    button(action, label),
                ]),
            ]);
        }

        function acceptance(state) {
            const reason = InterventionLab.objection(state);
            const reply = state.ack
                ? panel([
                      h(
                          "p",
                          {
                              role: "status",
                          },
                          [fieldNotes.objections[reason]],
                      ),
                      reason ? copy.wants : "",
                  ])
                : "";
            return [
                preview(state),
                panel(copy.observation),
                button("feedback", copy.feedback),
                reply,
                call("sign", copy.sign, !InterventionLab.accepted(state)),
                " ",
                button("revise", copy.revise),
                state.ack && reason ? consult(state) : "",
            ];
        }

        function evidenceLog(state) {
            const lab = InterventionLab;
            const entries = [
                ...state.observations.map((item) => [
                    item.series,
                    [
                        copy.manualTrial,
                        testTitle(item.test),
                        h("br"),
                        detail(simulate(item.config, item.test)),
                        h("br"),
                        item.faults.map((id) => Object.values(faults)[id]).join(" "),
                        h("br"),
                        h("b", null, [lab.corrected(state, item) ? copy.verified : copy.review]),
                    ],
                ]),
                ...state.blocked.map((item) => [
                    item.series,
                    copy.suspended + (item.row + 1) + " · " + Object.values(faults)[item.fault],
                ]),
                ...state.refusals.map((item) => [
                    item.series,
                    copy.opinion + fieldNotes.objections[item.reason],
                ]),
                ...state.reviews.map((item) => [
                    item.series,
                    copy.defined + fieldNotes.criteria[item.requirement],
                ]),
            ];
            if (!entries.length) return "";
            return h(
                "details",
                {
                    class: "hist13",
                },
                [
                    h("summary", null, [copy.observations, entries.length, ")"]),
                    entries
                        .sort(([a], [b]) => a - b)
                        .map(([series, text]) => h("p", null, [copy.after, series, copy.series, text])),
                ],
            );
        }

        function introduction(a) {
            const p = a.phase;
            let intro = h("details", null, [h("summary", null, [copy.meaning]), h("p", null, [legend])]);
            if (p === Step.interview)
                intro = [
                    intro,
                    [
                        h("p", null, [copy.interview]),
                        session.renderChoices(
                            "ask",
                            session.interviewQuestions.map(
                                ([q], i) => (a.questions & (1 << i) ? "✓ " : "") + q,
                            ),
                            a.q,
                        ),
                        a.q >= 0
                            ? h(
                                  "blockquote",
                                  {
                                      class: "goals13",
                                      role: "status",
                                  },
                                  [session.interviewQuestions[a.q][1]],
                              )
                            : "",
                        session.pilotButton(
                            "story",
                            copy.brief,
                            session.challengeMode ? !a.questions : a.questions !== 15,
                        ),
                    ],
                ];
            if (p === Step.brief)
                intro = [
                    intro,
                    [
                        session.needOptions.map(([title, opts], i) => [
                            h("h4", null, [title]),
                            session.renderChoices("word" + i, opts, a.story[i]),
                        ]),
                        h(
                            "p",
                            {
                                class: "goals13",
                            },
                            [
                                session.needOptions
                                    .map(([title, opts], i) => title + " " + (opts[a.story[i]] || "…"))
                                    .join(" "),
                                ".",
                            ],
                        ),
                        h("h4", null, [copy.criteria]),
                        session.renderChecklist("criterion", session.acceptanceOptions, a.criteria),
                        session.pilotButton("listen", copy.returnInterview),
                        " ",
                        session.pilotButton("spec", copy.validate),
                    ],
                ];
            if (p === Step.observe)
                intro = [
                    intro,
                    [
                        h("p", null, [copy.reproduce]),
                        session.renderOriginalForm(a),
                        session.pilotButton("baseline", copy.register),
                    ],
                ];

            return intro;
        }

        function render(state) {
            const step = state.phase;
            let html = [
                h("small", null, [
                    copy.name,
                    cycle[step].toUpperCase(),
                    " · ",
                    copy.date + (InterventionLab.surveyDay(state) - (step >= Step.measure ? 0 : 15)),
                    copy.simulation,
                ]),
                h("h3", null, [headings[step]]),
                h("progress", {
                    "aria-label": copy.round,
                    value: step,
                    max: "9",
                }),
            ];
            if (step <= Step.observe) html = [html, introduction(state)];
            if (step === Step.build) html = [html, build(state)];
            if (step === Step.check) html = [html, check(state)];
            if (state.attempts.length) {
                html = [
                    html,
                    h(
                        "details",
                        {
                            class: "hist13",
                        },
                        [
                            h("summary", null, [copy.compareSeries, state.attempts.length, ")"]),
                            state.attempts.map((run, i) =>
                                h("details", null, [
                                    h("summary", null, [
                                        copy.batch,
                                        i + 1,
                                        " · ",
                                        run.passed,
                                        "/",
                                        run.total,
                                    ]),
                                    h("p", null, [
                                        Object.keys(run.config)
                                            .filter((k) => run.config[k])
                                            .map((k) => rules[k])
                                            .join(" · "),
                                    ]),
                                    run.rows.map((row) =>
                                        h("p", null, [
                                            testTitle(row.test),
                                            h("br"),
                                            detail(row),
                                            h("br"),
                                            row.faults.map((id) => Object.values(faults)[id]).join(" ") ||
                                                copy.compliant,
                                        ]),
                                    ),
                                ]),
                            ),
                        ],
                    ),
                ];
            }
            if (step === Step.accept) html = [html, acceptance(state)];
            if (step === Step.pilot)
                html = [
                    html,
                    [
                        h("p", null, [copy.pilot]),
                        call("measure", copy.measure + InterventionLab.surveyDay(state) + ""),
                    ],
                ];
            if (step >= Step.measure) html = [html, report(state)];
            if (state.note)
                html = [
                    html,
                    h(
                        "p",
                        {
                            role: "alert",
                            class: "miss13",
                        },
                        [session.pilotMessages[state.note]],
                    ),
                ];
            return h(
                "section",
                {
                    id: "month12",
                    tabindex: "-1",
                },
                [
                    html,
                    evidenceLog(state),
                    h(
                        "div",
                        {
                            class: "labAwards",
                        },
                        [chips(rewards(state))],
                    ),
                ],
            );
        }
        return {
            render,
            headings,
            legend,
        };
    })();

    return { InterventionView, InterventionController: createPilotController(session) };
}
