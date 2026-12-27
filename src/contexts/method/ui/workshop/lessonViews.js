import { lessonViewsCopy as copy } from "../../domain/lessonViews.content";
import { h } from "vue";
export function renderLesson(session, key, side) {
    const letter = (i) => "ABCD"[i];

    function compareDiagram() {
        const item = session.teaching[session.index];
        return h(
            "div",
            {
                class: "visual",
            },
            [
                h(
                    "div",
                    {
                        class: "switcher",
                    },
                    ["before", "after"].map((v) =>
                        h(
                            "button",
                            {
                                "data-side": v,
                                "aria-pressed": side === v,
                            },
                            v === "before" ? copy.before : copy.after,
                        ),
                    ),
                ),
                h(
                    "div",
                    {
                        class: "diagram",
                        "aria-live": "polite",
                    },
                    [item.source, ...item[side]].map((v, i) => [
                        i
                            ? h(
                                  "span",
                                  {
                                      "aria-hidden": true,
                                  },
                                  "→",
                              )
                            : null,
                        h("b", v),
                    ]),
                ),
            ],
        );
    }

    function advanced() {
        const item = session.teaching[session.index];
        return [h("h3", null, [copy.rule]), h("p", null, [item.expert]), testsLesson()];
    }

    function simple() {
        const item = session.teaching[session.index];
        return [
            h("h3", null, [copy.situation]),
            h("p", null, [item.story]),
            compareDiagram(),
            h("h3", null, [copy.retain]),
            h("p", null, [item.why]),
            h(
                "div",
                {
                    class: "reviewbox",
                },
                [h("small", null, [copy.feedback]), h("p", null, [session.d.ux[1]])],
            ),
            h(
                "button",
                {
                    class: "linkGuide",
                    "data-view": "solution",
                },
                [copy.understand],
            ),
        ];
    }

    function compareStart() {
        const before = session.results(-1),
            passed = session.count(before);
        return [
            h("h3", null, [copy.why, passed, copy.passing]),
            h("p", null, [copy.initial]),
            h(
                "div",
                {
                    class: "numbers",
                },
                [h("b", null, [passed, copy.succeeded]), h("b", null, [8 - passed, copy.failed])],
            ),
            h("p", null, [session.guides[session.index].start]),
            h("h3", null, [copy.cases]),
            before.map((r) =>
                h(
                    "div",
                    {
                        class: "initialRow",
                    },
                    [
                        h("span", null, [r.name]),
                        h(
                            "span",
                            {
                                class: r.was ? "good" : "orange",
                            },
                            [r.was ? "✓ " : "✕ ", r.base],
                        ),
                        h("small", null, [copy.expected, r.expected]),
                    ],
                ),
            ),
            h(
                "p",
                {
                    class: "hint",
                },
                [copy.first],
            ),
        ];
    }

    function solution() {
        const g = session.guides[session.index],
            turn = session.s.log.at(-1),
            choice = turn?.m ?? session.s.m,
            diagnosis = turn?.h ?? session.s.h;
        const outcomeText = turn
            ? h(
                  "div",
                  {
                      class: "reviewbox",
                  },
                  [
                      h("b", null, [
                          copy.last,
                          session.count(session.results(turn.m)),
                          "/" + session.d.tests.length,
                      ]),
                      h("p", null, [session.d.solutions[turn.m][0], ". ", g.decisions[turn.m]]),
                      h("p", null, [
                          copy.prediction,
                          session.forecasts[turn.p],
                          ". ",
                          turn.p === session.outcome(session.results(turn.m)) ? copy.correct : copy.outcome,
                      ]),
                  ],
              )
            : h(
                  "p",
                  {
                      class: "hint",
                  },
                  [copy.read],
              );
        return [
            h("h3", null, [copy.summary]),
            h("p", null, [g.initial]),
            outcomeText,
            h("h3", null, [copy.plan]),
            h("p", null, [
                h("strong", null, [
                    copy.hypothesis,
                    letter(session.d.cause),
                    " · ",
                    session.d.hyp[session.d.cause][0],
                ]),
            ]),
            h("p", null, [g.method]),
            diagnosis >= 0 && diagnosis !== session.d.cause
                ? h(
                      "p",
                      {
                          class: "warning",
                      },
                      [copy.idea, letter(diagnosis), " · ", session.d.hyp[diagnosis][1]],
                  )
                : "",
            h("h3", null, [copy.do]),
            session.d.solutions.map(([name], i) =>
                h(
                    "div",
                    {
                        class: "answerRow " + (i === g.best ? "right" : ""),
                    },
                    [
                        h("strong", null, [letter(i), " · ", name]),
                        h("small", null, [
                            i === g.best ? copy.solution : copy.limit,
                            " · ",
                            session.count(session.results(i)),
                            "/" + session.d.tests.length,
                            choice === i ? copy.chosen : "",
                        ]),
                        h("p", null, [g.decisions[i]]),
                    ],
                ),
            ),
            h("h3", null, [copy.check]),
            h("p", null, [copy.using, letter(g.best), copy.results]),
            h(
                "button",
                {
                    class: "linkGuide",
                    "data-view": "tests",
                },
                [copy.inspect],
            ),
            h("h3", null, [copy.adjust]),
            h("p", null, [
                h("strong", null, [copy.explanation, letter(session.d.why), " · "]),
                session.d.reason[session.d.why],
            ]),
            h("p", null, [session.d.loop]),
            h(
                "div",
                {
                    class: "reviewbox",
                },
                [h("small", null, [copy.example]), h("p", null, [session.d.ux[1]])],
            ),
            h("p", null, [session.d.next]),
            h(
                "button",
                {
                    class: "linkGuide",
                    "data-view": "challenge",
                },
                [copy.understandChallenge],
            ),
        ];
    }

    function testsLesson() {
        const g = session.guides[session.index],
            turn = session.s.log.at(-1),
            user = turn ? session.results(turn.m) : null;
        return [
            h("h3", null, [copy.trials]),
            h("p", null, [copy.beforeDefinition, turn ? copy.trialDefinition : copy.afterFirst]),
            session.results(g.best).map((r, i) => {
                const u = user?.[i];
                return h(
                    "article",
                    {
                        class: "answerRow",
                    },
                    [
                        h("strong", null, [String(i + 1).padStart(2, "0"), " · ", r.name]),
                        h(
                            "div",
                            {
                                class: "values",
                            },
                            [
                                h("span", null, [
                                    copy.beforeLabel,
                                    h(
                                        "b",
                                        {
                                            class: r.was ? "good" : "orange",
                                        },
                                        [r.base],
                                    ),
                                ]),
                                u
                                    ? h("span", null, [
                                          copy.testLabel,
                                          h(
                                              "b",
                                              {
                                                  class: u.ok ? "good" : "orange",
                                              },
                                              [u.actual],
                                          ),
                                      ])
                                    : "",
                                h("span", null, [
                                    copy.goal,
                                    h(
                                        "b",
                                        {
                                            class: "good",
                                        },
                                        [r.expected],
                                    ),
                                ]),
                            ],
                        ),
                        u
                            ? h("small", null, [
                                  u.reg
                                      ? copy.regression
                                      : u.fixed
                                        ? copy.repaired
                                        : u.ok
                                          ? copy.preserved
                                          : copy.error,
                              ])
                            : "",
                        h("p", null, [g.cases[i]]),
                    ],
                );
            }),
            h(
                "button",
                {
                    "data-view": "challenge",
                    class: "linkGuide",
                },
                [copy.ninth],
            ),
        ];
    }

    function challenge() {
        const g = session.guides[session.index],
            m = session.missions[session.index];
        const tried =
            session.s.trial >= 0
                ? h(
                      "p",
                      {
                          class: "warning",
                      },
                      [copy.last, m.choices[session.s.trial], ". ", m.trace[session.s.trial]],
                  )
                : "";
        return [
            h("h3", null, [m.title]),
            h("p", null, [m.field]),
            h(
                "div",
                {
                    class: "reviewbox",
                },
                [
                    h("small", null, [copy.decision, letter(m.expected.indexOf(m.goal))]),
                    h("strong", null, [m.goal]),
                    h("p", null, [g.challenge]),
                ],
            ),
            tried,
            h("h3", null, [copy.action]),
            m.choices.map((choice, i) =>
                h(
                    "div",
                    {
                        class: "answerRow " + (i === g.patch ? "right" : ""),
                    },
                    [
                        h("strong", null, [letter(i), " · ", choice]),
                        h("small", null, [i === g.patch ? copy.solution : copy.reasoning]),
                        h("p", null, [m.trace[i]]),
                    ],
                ),
            ),
            h("h3", null, [copy.response]),
            h(
                "div",
                {
                    class: "reviewbox",
                },
                [h("small", null, [copy.message, letter(m.answer)]), h("p", null, [m.messages[m.answer]])],
            ),
            h("p", null, [g.whyMessage]),
            h("h3", null, [copy.record]),
            h("p", null, [m.retain]),
            h("p", null, [m.next]),
        ];
    }

    const views = {
        start: compareStart,
        simple,
        solution,
        tests: advanced,
        challenge,
    };
    return views[key]();
}
