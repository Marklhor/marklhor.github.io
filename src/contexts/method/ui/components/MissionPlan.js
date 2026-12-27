import { missionPlanCopy as copy } from "../../domain/missionPlan.content";
import { actionFields } from "../../domain/mission";
import { actionCount, allLogs } from "../../domain/mission";
import { h } from "vue";
export function MissionPlan({ session }) {
    const {
        limitReached,
        chooseAction,
        duties,
        actionDeadlines,
        expectedAction,
        configured,
        hasValidProof,
        countCompletedActions,
        changeField,
        candidates,
        renderChoices,
    } = session;

    function renderActionField(id, options, current) {
        return h("label", null, [
            actionFields[id],
            h("select", { onChange: changeField, "data-field": id }, [
                h(
                    "option",
                    {
                        value: "-1",
                    },
                    [copy.choosePlaceholder],
                ),
                options
                    .map((name, i) => ({
                        name,
                        i,
                    }))
                    .sort((a, b) => a.name.localeCompare(b.name, "fr"))
                    .map((o) =>
                        h(
                            "option",
                            {
                                value: o.i,
                                selected: current === o.i,
                            },
                            [o.name],
                        ),
                    ),
            ]),
        ]);
    }

    function renderPlan(f) {
        const i = f.active,
            t = duties[i],
            a = f.actions[i],
            num = countCompletedActions(f);
        const blocked = t[5].filter((n) => !hasValidProof(f, n));
        const bad = expectedAction(i).findIndex(
            (v, k) =>
                v !== a[k] &&
                !(k === 0 && a[k] >= 0 && a[k] === f.delegates[i]) &&
                !(k === 1 && a[k] >= 0 && a[k] === f.early[i]),
        );
        const ok = configured(f, i),
            done = hasValidProof(f, i),
            failed = i === 3 && !f.repeat;
        const evidence = failed ? copy.batch : t[6];
        const itemState = (n) =>
            hasValidProof(f, n) ? copy.closed : configured(f, n) ? copy.verify : copy.missing;
        const navigation = duties.map((d, n) =>
            h(
                "button",
                { onClick: () => chooseAction({ task: String(n) }), "data-task": n, "aria-pressed": i === n },
                [h("span", null, ["0", n + 1, " · ", itemState(n)]), d[0]],
            ),
        );
        const instruction =
            bad < 0
                ? copy.assignment
                : a[bad] < 0
                  ? copy.fill
                  : [copy.owner + t[3], copy.deadline + t[3], copy.document][bad];
        let box = [
            h("small", null, [copy.action, i + 1, " / " + String(actionCount).padStart(2, "0")]),
            h("h3", null, [t[0]]),
            h("p", null, [t[3]]),
            h(
                "div",
                {
                    class: "fields11",
                },
                [
                    renderActionField(
                        0,
                        duties.map((d) => d[1]),
                        a[0],
                    ),
                    renderActionField(1, actionDeadlines, a[1]),
                    renderActionField(
                        2,
                        duties.map((d) => d[2]),
                        a[2],
                    ),
                ],
            ),
            h(
                "p",
                {
                    role: "status",
                },
                [instruction],
            ),
        ];
        if (f.pending[0] === i) {
            const [, k, v] = f.pending;
            box = [
                box,
                h(
                    "div",
                    {
                        class: "goals13",
                    },
                    [
                        h("h4", null, [copy.impact]),
                        h("p", null, [
                            k === 0
                                ? copy.substitute + duties[v][1] + copy.evidenceChange
                                : k === 1
                                  ? copy.reschedule + actionDeadlines[v] + copy.originalDeadline
                                  : copy.justification,
                        ]),
                        k === 0 || (k === 1 && v < duties[i][4])
                            ? h(
                                  "button",
                                  {
                                      onClick: () => chooseAction({ impact: "1" }),
                                      "data-impact": "1",
                                  },
                                  [copy.confirm],
                              )
                            : k === 2
                              ? h(
                                    "button",
                                    {
                                        onClick: () => chooseAction({ impact: "2" }),
                                        "data-impact": "2",
                                    },
                                    [copy.reopen],
                                )
                              : h("p", null, [copy.late]),
                        " ",
                        h("button", { onClick: () => chooseAction({ impact: "0" }), "data-impact": "0" }, [
                            copy.keep,
                        ]),
                    ],
                ),
            ];
        }
        if (ok) {
            if (i === 1 && !f.layers.every((v, k) => v === [1, 2, 0][k]))
                box = [box, renderClassification(f)];
            else if (blocked.length)
                box = [
                    box,
                    h(
                        "p",
                        {
                            class: "warning",
                        },
                        [copy.prerequisite, blocked.map((n) => duties[n][0]).join(", "), "."],
                    ),
                ];
            else {
                let proof = [h("small", null, [copy.proof]), h("p", null, [evidence])];
                if (done)
                    proof = [
                        proof,
                        h(
                            "b",
                            {
                                class: "good",
                            },
                            [copy.validated],
                        ),
                    ];
                else if (failed && f.investigate) proof = [proof, renderInvestigation(f)];
                else
                    proof = [
                        proof,
                        [
                            h("button", { onClick: () => chooseAction({ proof: "1" }), "data-proof": "1" }, [
                                copy.approve,
                            ]),
                            " ",
                            h("button", { onClick: () => chooseAction({ proof: "0" }), "data-proof": "0" }, [
                                failed ? copy.investigate : copy.request,
                            ]),
                        ],
                    ];
                if (f.comment)
                    proof = [
                        proof,
                        h(
                            "p",
                            {
                                role: "status",
                            },
                            [copy.feedback[f.comment]],
                        ),
                    ];
                box = [
                    box,
                    h(
                        "div",
                        {
                            class: "proof11",
                        },
                        [proof],
                    ),
                ];
                if (done && num < 6)
                    box = [
                        box,
                        h(
                            "button",
                            {
                                onClick: () =>
                                    chooseAction({
                                        task: String(
                                            duties.findIndex(
                                                (d, n) =>
                                                    !hasValidProof(f, n) &&
                                                    d[5].every((x) => hasValidProof(f, x)),
                                            ),
                                        ),
                                    }),
                                class: "primary",
                                "data-task": duties.findIndex(
                                    (d, n) => !hasValidProof(f, n) && d[5].every((x) => hasValidProof(f, x)),
                                ),
                            },
                            [copy.next],
                        ),
                    ];
            }
        }
        return [
            h(
                "h3",
                {
                    id: "docTitle",
                    tabindex: "-1",
                },
                [copy.title],
            ),
            num === 0
                ? h("button", { onClick: () => chooseAction({ editplan: "1" }), "data-editplan": "1" }, [
                      copy.edit,
                  ])
                : "",
            h("p", null, [
                f.path ? copy.postponed : copy.reserved,
                " · ",
                num,
                copy.closedCount(actionCount),
            ]),
            h("progress", {
                max: "6",
                value: num,
                "aria-label": copy.completed,
            }),
            h("p", null, [copy.instructions]),
            h(
                "div",
                {
                    class: "layout11",
                },
                [
                    h(
                        "div",
                        {
                            class: "tasks11",
                        },
                        [navigation],
                    ),
                    h(
                        "article",
                        {
                            id: "action11",
                            tabindex: "-1",
                        },
                        [box],
                    ),
                ],
            ),
            h(
                "article",
                {
                    class: "release11",
                    tabindex: "-1",
                },
                [
                    h("h3", null, [copy.decision]),
                    num !== actionCount
                        ? h("p", null, [copy.blocked, 6 - num, copy.remaining])
                        : f.done
                          ? [
                                h(
                                    "p",
                                    {
                                        class: "good",
                                    },
                                    ["✓ ", f.path ? copy.formal : copy.lifted, copy.afterApproval],
                                ),
                                renderPilot(f),
                                h(
                                    "button",
                                    { onClick: () => chooseAction({ book: "1" }), "data-book": "1" },
                                    [copy.notebook],
                                ),
                                " ",
                                h(
                                    "button",
                                    {
                                        onClick: () => chooseAction({ again10: "1" }),
                                        "data-again10": "1",
                                    },
                                    [copy.replay],
                                ),
                            ]
                          : [
                                h("p", null, [copy.ready]),
                                h(
                                    "button",
                                    {
                                        onClick: () => chooseAction({ release: "0" }),
                                        "data-release": "0",
                                    },
                                    [copy.defer],
                                ),
                                " ",
                                h(
                                    "button",
                                    {
                                        onClick: () => chooseAction({ release: "1" }),
                                        class: "primary",
                                        "data-release": "1",
                                    },
                                    [copy.sign],
                                ),
                                f.release === 0 ? h("p", null, [copy.suspended]) : "",
                            ],
                ],
            ),
            h("button", { onClick: () => chooseAction({ doc10: "7" }), "data-doc10": "7" }, [copy.review]),
        ];
    }

    function renderLibrary(f) {
        const selected = f.picks,
            wrong = selected.filter((n) => n >= 6);
        return h("article", null, [
            h(
                "h3",
                {
                    tabindex: "-1",
                    id: "docTitle",
                },
                [copy.build],
            ),
            h("p", null, [session.challengeMode ? copy.select : copy.choose, copy.retry]),
            h(
                "div",
                {
                    class: "pick12",
                },
                [
                    [3, 6, 0, 4, 8, 2, 7, 5, 1].map((n) =>
                        h(
                            "button",
                            {
                                onClick: () => chooseAction({ pick: String(n) }),
                                "data-pick": n,
                                "aria-pressed": selected.includes(n),
                            },
                            [selected.includes(n) ? "✓ " : "", candidates[n]],
                        ),
                    ),
                ],
            ),
            h(
                "p",
                {
                    role: "status",
                },
                [
                    limitReached.value ? copy.remove : "",
                    selected.length,
                    session.challengeMode ? copy.selected : copy.selectionCount(actionCount),
                    f.audit
                        ? (session.challengeMode && !wrong.length ? copy.risks : "") +
                          wrong.map((i) => copy.explanations[i - 6]).join(" ")
                        : "",
                ],
            ),
            h(
                "button",
                {
                    onClick: () => chooseAction({ build: "1" }),
                    class: "primary",
                    "data-build": "1",
                    disabled: !(session.challengeMode
                        ? selected.length > 0
                        : selected.length === actionCount),
                },
                [copy.check],
            ),
        ]);
    }
    const layers12 = copy.layers;
    const treatments12 = copy.treatments;

    function renderClassification(f) {
        return [
            h("h4", null, [copy.correction]),
            h("p", null, [copy.process]),
            layers12.map((x, i) => [
                h("p", null, [h("b", null, [x])]),
                renderChoices("layer" + i, treatments12, f.layers[i]),
                f.layers[i] < 0
                    ? ""
                    : f.layers[i] === [1, 2, 0][i]
                      ? h(
                            "p",
                            {
                                class: "good",
                            },
                            ["✓ ", copy.effects[i]],
                        )
                      : h(
                            "p",
                            {
                                role: "status",
                            },
                            [copy.prompts[i]],
                        ),
            ]),
        ];
    }

    function renderInvestigation(f) {
        const logs = copy.logs;
        const unlocked = session.challengeMode || f.clues === allLogs;
        return [
            h("h4", null, [copy.why]),
            h("p", null, [copy.inspect]),
            renderChoices(
                "log13",
                copy.causes.map((l, i) => (f.clues & (1 << i) ? "✓ " : "") + l),
                f.clue - 1,
            ),
            f.clue ? h("p", null, [logs[f.clue - 1]]) : "",
            unlocked ? renderChoices("cause", copy.solutions, f.cause) : "",
            f.cause < 0
                ? ""
                : f.cause === 1 && f.clues === allLogs
                  ? [
                        h("p", null, [copy.available]),
                        h(
                            "button",
                            {
                                onClick: () => chooseAction({ retest: "1" }),
                                class: "primary",
                                "data-retest": "1",
                            },
                            [copy.retest],
                        ),
                    ]
                  : h(
                        "p",
                        {
                            role: "status",
                        },
                        [copy.analysis[f.cause]],
                    ),
        ];
    }
    const renderPilot = (file) =>
        h(session.PilotPanel, {
            state: file.pilot,
        });
    return session.currentMission().built
        ? renderPlan(session.currentMission())
        : renderLibrary(session.currentMission());
}
