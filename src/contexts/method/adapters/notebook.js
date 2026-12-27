import { pilotCopy } from "../domain/pilot.content";
import { notebookCopy as copy } from "../domain/notebook.content";
import { InterventionLab } from "../domain/simulation";
import { fieldNotes } from "../domain/labCopy";
import { LabCopy } from "../domain/labCopy";

const winAnsi = Object.freeze({
    // WinAnsi ne possède pas d’espace fine insécable. La ligne est déjà composée à l’encodage.
    "\u202f": 32,
    œ: 156,
    Œ: 140,
    "’": 146,
    "‘": 145,
    "“": 147,
    "”": 148,
    "–": 150,
    "—": 151,
    "…": 133,
    "€": 128,
});
const encode = (x) =>
    Array.from(x.normalize("NFC"), (c) =>
        (winAnsi[c] ?? (c.charCodeAt(0) <= 255 ? c.charCodeAt(0) : 63)).toString(16).padStart(2, "0"),
    ).join("");
const pdfString = (value) => "<" + encode(value) + ">";

export function createNotebook(session) {
    function totals() {
        const runs = session.saved.reduce((n, x) => n + x.log.length + x.attempts, 0);
        return {
            runs,
            revised: session.saved.filter((x) => x.log.length > 1 || x.attempts > 1).length,
            help: session.saved.filter((x) => x.help).length,
        };
    }

    function notebook(nameInput = "") {
        const data = totals(),
            pages = [],
            accent = "0.76 0.29 0.03",
            blue = "0.04 0.36 0.55",
            ink = "0.08 0.14 0.21",
            white = "1 1 1",
            light = "0.93 0.96 0.98";
        let out = "";
        const box = (x, y, w, h, c) =>
            (out += c + " rg " + x + " " + (842 - y - h) + " " + w + " " + h + " re f\n");
        const poly = (p, c) =>
            (out +=
                c +
                " rg " +
                p.map(([x, y], i) => x + " " + (842 - y) + (i ? " l" : " m")).join(" ") +
                " h f\n");

        function drawText(x, y, t, z = 12, c = ink, b = false) {
            out +=
                "BT /F" +
                (b ? 2 : 1) +
                " " +
                z +
                " Tf " +
                c +
                " rg " +
                x +
                " " +
                (842 - y) +
                " Td <" +
                encode(t) +
                "> Tj ET\n";
        }
        const measure = document.createElement("canvas").getContext("2d");

        function para(x, y, t, w = 490, z = 12, c = ink) {
            measure.font = z + "px Arial";
            let l = "";
            // Conserver les espaces insécables avec le mot qui précède la ponctuation.
            for (const v of t.split(/[ \t\r\n]+/)) {
                const trial = l ? l + " " + v : v;
                if (l && measure.measureText(trial).width > w - 8) {
                    drawText(x, y, l, z, c);
                    l = v;
                    y += z * 1.35;
                } else l = trial;
            }
            drawText(x, y, l, z, c);
            return y + z * 1.35;
        }

        function start(title) {
            out = "";
            box(0, 0, 595, 107, ink);
            box(0, 104, 235, 3, "1 .52 .12");
            box(235, 104, 360, 3, ".39 .76 .98");
            drawText(38, 35, copy.header + session.$mode().toUpperCase(), 11, ".52 .83 1", true);
            drawText(38, 78, title, 24, white, true);
            drawText(38, 817, copy.subtitle, 10, blue, true);
            drawText(506, 817, "0" + (pages.length + 1) + " / 06", 11, ink, true);
        }
        const finish = () => pages.push(out);
        start(copy.title);
        const name = nameInput.trim();
        drawText(38, 166, name || copy.anonymous, name.length > 20 ? 17 : 22, ink, true);
        drawText(
            38,
            196,
            session.labs.length +
                copy.competencies +
                session.totalCases +
                copy.validated +
                data.runs +
                copy.simulations,
            12,
            blue,
            true,
        );
        box(38, 227, 519, 268, ink);
        for (let i = 0; i < 16; i++) box(53 + i * 32, 227, 0.45, 268, ".18 .23 .3");
        for (let i = 0; i < 8; i++) box(38, 247 + i * 32, 519, 0.45, ".18 .23 .3");
        poly(
            [
                [298, 255],
                [395, 309],
                [298, 363],
                [201, 309],
            ],
            "1 .61 .25",
        );
        poly(
            [
                [201, 309],
                [298, 363],
                [298, 468],
                [201, 414],
            ],
            ".9 .42 .02",
        );
        poly(
            [
                [395, 309],
                [298, 363],
                [298, 468],
                [395, 414],
            ],
            ".41 .78 .98",
        );
        session.skills8.forEach((v, i) => {
            let x = 38 + (i % 2) * 265,
                y = 531 + Math.floor(i / 2) * 61;
            box(x, y, 250, 51, light);
            drawText(x + 12, y + 31, "0" + (i + 1), 14, accent, true);
            drawText(x + 44, y + 31, v, 14, ink, true);
        });
        let disclaimerY = 755;
        for (const sentence of copy.disclaimer) {
            disclaimerY = para(38, disclaimerY, sentence, 505, 11);
        }
        finish();
        for (let n = 0; n < 3; n++) {
            start(copy.objectives[n]);
            for (let j = 0; j < 2; j++) {
                const i = n * 2 + j,
                    t = session.saved[i],
                    lab = session.labs[i],
                    m = session.missions[i],
                    y = 130 + j * 335,
                    last = t.log.at(-1),
                    first = t.log[0];
                box(38, y, 519, 317, light);
                box(38, y, 4, 317, j ? blue : accent);
                drawText(
                    52,
                    y + 25,
                    "0" +
                        (i + 1) +
                        "    " +
                        session.skills8[i].toUpperCase() +
                        "     /     " +
                        t.log.length +
                        copy.prototypes +
                        t.attempts +
                        copy.trials,
                    11,
                    blue,
                    true,
                );
                drawText(52, y + 53, lab.title, 15, ink, true);
                const score = (k) =>
                    lab.tests.filter(([_, v, ...args]) => lab.run(k, ...args)[0] === v).length;
                const chosen = lab.solutions[last.m][0];
                let yy = y + 80;
                const row = (head, desc) => {
                    drawText(52, yy, head, 10, accent, true);
                    yy = para(52, yy + 17, desc, 486, 11.3) + 10;
                };
                row(copy.plan, lab.hyp[lab.cause][0]);
                row(
                    copy.develop,
                    first.m === last.m
                        ? copy.finalChoice + chosen + " (" + score(last.m) + "/" + lab.tests.length + ")."
                        : copy.initialChoice +
                              lab.solutions[first.m][0] +
                              " » (" +
                              score(first.m) +
                              "/" +
                              lab.tests.length +
                              copy.changedTo +
                              chosen +
                              " » (" +
                              score(last.m) +
                              "/" +
                              lab.tests.length +
                              ").",
                );
                const missed = t.attemptLog?.find((k) => k !== session.guides[i].patch);
                row(
                    copy.verify,
                    missed == null
                        ? copy.handled
                        : copy.restarted + m.choices[missed] + ". " + m.trace[missed],
                );
                row(
                    copy.adjust,
                    i === 5
                        ? copy.comparison
                        : session.reviews[i][session.reviews[i][3]] + ". " + session.reviews[i][2],
                );
                if (yy > y + 329) throw Error(copy.barLegend + i);
            }
            finish();
        }
        start(copy.actionPlan);
        const f = session.currentMission();
        const heading = f.built
            ? (f.example ? copy.demo : "") +
              (session.qualified(f) ? (f.path ? copy.globalClause : copy.partialClause) : copy.reconsider)
            : copy.mission;
        drawText(38, 138, heading, 15, blue, true);
        para(
            38,
            158,
            f.built
                ? session.countCompletedActions(f) +
                      "/" +
                      session.duties.length +
                      copy.closed +
                      (f.done ? copy.agreement : copy.release)
                : copy.openMission,
            510,
            11,
        );
        const notes = copy.notes;
        const rows = f.built ? session.duties.map((_, i) => i) : f.picks;
        rows.forEach((i, j) => {
            const y = 184 + j * (f.built ? 82 : 52);
            box(38, y, 519, f.built ? 77 : 48, light);
            if (!f.built) {
                drawText(48, y + 24, copy.provisional + session.candidates[i], 11, blue, true);
                return;
            }
            const [r, d, p] = f.actions[i],
                ok = session.hasValidProof(f, i),
                renew = f.reopened.includes(i);
            drawText(
                48,
                y + 17,
                session.duties[i][0] +
                    "    /    " +
                    (ok
                        ? copy.accepted
                        : renew
                          ? copy.renew
                          : session.configured(f, i)
                            ? copy.verifyAgain
                            : copy.missing),
                12,
                blue,
                true,
            );
            drawText(
                48,
                y + 33,
                (session.duties[r]?.[1] || copy.owner) +
                    "   /   " +
                    (session.actionDeadlines[d] || copy.deadline),
                10,
                ink,
                true,
            );
            para(
                48,
                y + 49,
                (session.duties[p]?.[2] || copy.evidence) +
                    " · " +
                    (ok
                        ? notes[i]
                        : renew
                          ? copy.changeImpact
                          : i === 3 && f.investigate
                            ? copy.batchError
                            : session.duties[i][3]),
                496,
                10.3,
            );
        });
        if (!rows.length) para(38, 230, copy.instructions, 500, 13);
        const a = f.pilot;
        const old = f.history13.filter(([k]) => k === 5);
        const reason = a.diagnosed.map((i) => copy.faults[i]);
        const evidence = InterventionLab.lastRun(a);
        const results = evidence ? evidence.passed + "/" + evidence.total + copy.passing : "";
        const causes = reason.length ? copy.causes + reason.join(", ") + ". " : "";
        const decision =
            a.phase === InterventionLab.Step.learn && InterventionLab.canDeploy(a)
                ? copy.deployment
                : pilotCopy.headings[a.phase] + ".";
        const outcome = a.score ? copy.outcome(InterventionLab.surveyDay(a), a.score) : "";
        const manual = a.observations.length;
        const failures = a.observations.filter((item) => !InterventionLab.corrected(a, item));
        const proof = manual
            ? copy.manual +
              manual +
              copy.including +
              (manual - failures.length) +
              copy.retested +
              LabCopy.scenarios[(failures[0] || a.observations.at(-1)).test.scenario] +
              " · " +
              (failures.length ? copy.pending : copy.corrected)
            : "";
        const review = a.refusals.length ? copy.request : "";
        const note = a.priority >= 0 ? session.followUpTopics[a.priority][2] : "";
        let bottom = para(
            38,
            683,
            f.done
                ? proof +
                      review +
                      fieldNotes.criteria[a.requirement] +
                      " " +
                      causes +
                      results +
                      outcome +
                      decision +
                      " " +
                      note +
                      (a.retained >= 0
                          ? copy.saved + LabCopy.scenarios[a.saved[a.retained].scenario] + "."
                          : "")
                : copy.acceptance,
            510,
            9,
        );
        if (f.done) bottom = para(38, bottom + 1, InterventionLab.rewards(a).join(" / "), 510, 9.4, blue);
        para(
            38,
            bottom + 2,
            copy.reopened +
                f.history13.filter(([k]) => k === 1).length +
                copy.archives +
                old.length +
                copy.cycles +
                a.attempts.length,
            510,
            9,
        );
        finish();
        start(copy.method);
        para(38, 153, copy.approach, 510, 13);
        const arrow = (x, y, u, v) => {
            const a = Math.atan2(v - y, u - x),
                dx = Math.cos(a),
                dy = Math.sin(a);
            out += "q 2 w " + blue + " RG " + x + " " + (842 - y) + " m " + u + " " + (842 - v) + " l S Q\n";
            poly(
                [
                    [u, v],
                    [u - 9 * dx + 5 * dy, v - 9 * dy - 5 * dx],
                    [u - 9 * dx - 5 * dy, v - 9 * dy + 5 * dx],
                ],
                blue,
            );
        };
        [
            [199, 212],
            [360, 331],
            [199, 450],
            [38, 331],
        ]
            .map((position, index) => [...position, ...copy.phases[index]])
            .forEach(([x, y, a, b]) => {
                box(x, y, 197, 72, light);
                drawText(x + 14, y + 26, a, 14, blue, true);
                drawText(x + 14, y + 51, b, 11);
            });
        arrow(397, 251, 464, 327);
        arrow(465, 405, 397, 487);
        arrow(197, 487, 128, 406);
        arrow(128, 327, 197, 251);
        box(242, 335, 111, 66, light);
        drawText(264, 350, copy.front, 11, ink, true);
        arrow(280, 356, 280, 380);
        arrow(306, 380, 306, 356);
        drawText(269, 395, copy.back, 11, ink, true);
        para(38, 552, copy.iteration, 507, 12);
        para(38, 666, copy.requirement);
        drawText(38, 735, copy.signature, 15, ink, true);
        drawText(38, 774, copy.projects, 12, blue, true);
        finish();
        return pdfVector(pages);
    }

    function pdfVector(pages) {
        const tags = [];
        pages = pages.map((content, p) => {
            const lines = [];
            tags.push(lines);
            return content
                .trim()
                .split("\n")
                .map((line) => {
                    if (!line.startsWith("BT ")) return "/Artifact BMC " + line + " EMC\n";
                    if (line.includes(" 25 Td ")) return "/Artifact BMC " + line + " EMC\n";
                    const role = line.includes(" 24 Tf ")
                        ? "H1"
                        : p === 5 && line.includes(" 68 Td ")
                          ? "Link"
                          : line.includes("/F2 15 Tf ")
                            ? "H2"
                            : "P";
                    const i = lines.push(role) - 1;
                    return "/" + role + " <</MCID " + i + ">> BDC " + line + " EMC\n";
                })
                .join("");
        });
        let data = "%PDF-1.7\n",
            offsets = [0];

        function add(x) {
            offsets.push(data.length);
            data += offsets.length - 1 + " 0 obj\n" + x + "\nendobj\n";
        }
        add(
            "<< /Type /Catalog /Lang (fr-FR) /MarkInfo << /Marked true >> /StructTreeRoot 18 0 R /ViewerPreferences << /DisplayDocTitle true >> /Pages 2 0 R >>",
        );
        add("<< /Type /Pages /Count 6 /Kids [5 0 R 7 0 R 9 0 R 11 0 R 13 0 R 15 0 R] >>");
        for (const font of ["Helvetica", "Helvetica-Bold"])
            add("<< /Type /Font /Subtype /Type1 /BaseFont /" + font + " /Encoding /WinAnsiEncoding >>");
        pages.forEach((p, i) => {
            add(
                "<< /Type /Page /Tabs /S /StructParents " +
                    i +
                    " /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " +
                    (6 + 2 * i) +
                    " 0 R " +
                    (i === 5 ? "/Annots [17 0 R]" : "") +
                    " >>",
            );
            add("<< /Length " + p.length + " >>\nstream\n" + p + "endstream");
        });
        add(
            `<< /Type /Annot /Subtype /Link /StructParent 6 /Contents ${pdfString(copy.linkLabel)} /Rect [38 62 290 84] /Border [0 0 0] /A << /S /URI /URI ${pdfString(copy.portfolioUrl)} >> >>`,
        );
        let id = 22,
            linkId;
        const ids = tags.map((arr) => arr.map(() => id++));
        const ref = (i) => i + " 0 R";
        add("<< /Type /StructTreeRoot /K [19 0 R] /ParentTree 20 0 R /ParentTreeNextKey 7 >>");
        add("<< /Type /StructElem /S /Document /P 18 0 R /K [" + ids.flat().map(ref).join(" ") + "] >>");
        tags.forEach((arr, i) =>
            arr.forEach((tag, k) => {
                if (tag === "Link") linkId = ids[i][k];
            }),
        );
        add(
            "<< /Nums [" +
                ids.map((arr, i) => i + " [" + arr.map(ref).join(" ") + "]").join(" ") +
                " 6 " +
                ref(linkId) +
                "] >>",
        );
        add(`<< /Title ${pdfString(copy.metadataTitle)} /Author ${pdfString(copy.author)} >>`);
        tags.forEach((arr, i) =>
            arr.forEach((tag, k) =>
                add(
                    "<< /Type /StructElem /S /" +
                        tag +
                        " /P 19 0 R /Pg " +
                        ref(5 + 2 * i) +
                        " /K " +
                        (tag === "Link" ? "[" + k + " << /Type /OBJR /Obj 17 0 R >>]" : k) +
                        " >>",
                ),
            ),
        );
        const start = data.length;
        data +=
            "xref\n0 " +
            offsets.length +
            "\n0000000000 65535 f \n" +
            offsets
                .slice(1)
                .map((x) => String(x).padStart(10, "0") + " 00000 n \n")
                .join("") +
            "trailer\n<< /Size " +
            offsets.length +
            " /Root 1 0 R /Info 21 0 R >>\nstartxref\n" +
            start +
            "\n%%EOF";
        return new Blob([data], {
            type: "application/pdf",
        });
    }
    return {
        totals,
        notebook,
    };
}
