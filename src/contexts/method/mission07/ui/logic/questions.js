import { questionsCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { questionsText as copyText } from "../../domain/messages";
import { LIMIT, money, packs, percent, readMeasure, mm, verdict, objectives, sequence } from "../../domain/domain";
import { DIAMETER, PROBE_KEYS, probeAnswer, edge, valid } from "../../domain/specification";
import { questionSets, level, solutions, ordered } from "../../domain/questions";
import { CHECK_IDS } from "../../domain/audit-policy";
import { finalQuestions, defenceFor, ID_FIELDS, caseAnswers } from "../../domain/inquiry";
import { closing } from "../../domain/presentation";
import { acceptablePlan, FAULTS, REPAIRS, workload } from "../../domain/rules";
import { formatExercise } from "../../domain/practice";
import { planNames } from "../../domain/committee";
import { observedImpact } from "../../domain/indicators";
import { isPendingProof, validatedBefore, emitEvent, EVENT } from "../../domain/progress";
import { note, button } from "../fragments/workshop";
export function createQuestions(session) {
    function transferCase() {

        const test = session.transferCases[session.state.step];
        return test && session.state.pendingTests.has(session.state.step) ? test : null;
    }

    function planFeedback() {
        const e = session.estimate(),
            missing = session.requirements().filter(n => !session.coverage().has(n));
        const moneyDelta = LIMIT.money - e.cost,
            timeDelta = LIMIT.time - e.days;
        return copyText.votrePlanCoute + money(e.cost) + " sur " + money(LIMIT.money) + copyText.etPrend + e.days +
            copyText.joursSur + LIMIT.time + ". " + (moneyDelta < 0 ? copyText.depassementDe + money(-moneyDelta) :
                copyText.soldeDe + money(moneyDelta)) + " · " + (timeDelta < 0 ? -timeDelta + copyText.jDeRetard :
                timeDelta +
                copyText.jDeMarge) + ". " + (missing.length ? copyText.controlesManquants + missing.map(n => packs[n][
                    0])
                .join(", ") : copyText.tousLesControlesRequisSontPrevus) + (!e.fits ?
                copyText.comparezLesCampagnesGroupeesEtRetirezLes : "");
    }

    function explainMistake(key) {
        const choice = session.val(key);
        if (["type0", "type1", "type2"].includes(key)) return [
            copyText.vousYVoyezLeButDeL,
            copyText.vousYVoyezUneObligationCherchezLa,
            copyText.vousYVoyezUnChoixDuFournisseur
        ][choice];
        if (key === "ratio" && percent(choice) === 99.8)
            return copyText.vousAvezCalculeLaPartDesTraces;
        if (key === "residual" && Number(choice) === 80)
            return copyText.vousAvezReprisLeRisqueAvantCorrection;
        if (key === "lo" || key === "hi") {
            const delta = readMeasure(choice) - (key === "lo" ? DIAMETER.min : DIAMETER.max);
            const wider = key === "lo" ? delta < 0 : delta > 0;
            return copyText.votreLimite + (wider ? copyText.elargit : copyText.reduit) + copyText.laPlageDe + mm(Math
                    .abs(delta)) +
                copyText.mmVousRisquez + (wider ? copyText.deLaisserPasserUnePieceHorsCote :
                    copyText.deRefuserUnePieceConforme);
        }
        if (key === "count37") return Number(choice) > session.state.proof.filter(r => !r.ok).length ?
            copyText.vousAvezCompteTropDEcartsDeux :
            copyText.certainesDifferencesVousOntEchappeComparezAussi;
        return "";
    }
    const mainCount = () => questionSets.flat().filter(key => !session.isExercise(key)).length;
    const numberFor = (step, key) => CHECK_IDS[key] ?? finalQuestions[key] ?? (key === "schedule" ? "Q8.7" : session
        .isExercise(key) ? "V" + (step + 1) + (key.endsWith(copyText.meaning) ? ".2" : ".1") : closing.some(([
            name]) =>
            name === key) ? "Q8." + (4 + closing.findIndex(([name]) => name === key)) : "Q" + (step + 1) + "." + (
            questionSets[step].indexOf(key) + 1));
    const keyNode = key => key === "schedule" ? session.$("game").querySelector("[data-plan]") : key === "lab" ?
        session.$("missionLab") : key === "rows" ? session.$("sample") : session.$("game").querySelector('[name="' +
            key + '"]');

    function labelQuestions() {
        const keys = questionSets[session.state.step] || [];
        for (const key of keys) {
            const node = keyNode(key);
            if (!node || node.dataset.numbered) continue;
            const label = document.createElement("span");
            label.className = "qNum";
            label.textContent = numberFor(session.state.step, key);
            label.title = levelName(key);
            label.dataset.level = level(key);
            const entry = node.closest(".entry");
            if (key === "schedule") {
                session.$("scheduleTitle").prepend(label)
            } else if (entry) {
                const text = entry.firstChild;
                const title = document.createElement("span");
                title.append(label, text.textContent);
                text.replaceWith(title);
            } else if (key === "lab") {
                node.previousElementSibling.prepend(label);
            } else if (key === "counter") {
                node.closest("label").before(label);
            } else {
                const first = key === "rows" ? node.closest(".bench") : node.closest("label");
                const heading = first.previousElementSibling;
                if (heading?.tagName === "H3") heading.prepend(label);
                else first.before(label);
            }
            node.dataset.numbered = "true";
            node.setAttribute("aria-describedby", "num-" + key);
            label.id = "num-" + key;
            for (const control of session.$("game").querySelectorAll('[name="' + key + '"]')) control.setAttribute(
                "aria-describedby", label.id);
        }
    }

    function jump(key) {
        const el = keyNode(key);
        if (!el) return;
        session.switchPane(false);
        const marker = session.$("num-" + key);
        (marker || el).scrollIntoView({
            block: "center"
        });
        const target = key === "lab" ? session.$("raw") : el;
        target.focus({
            preventScroll: true
        });
        if (marker && !matchMedia("(prefers-reduced-motion: reduce)").matches) marker.animate([{
            background: "#ffd28d",
            color: "#141414"
        }, {
            background: "#263b50",
            color: "#87dbff"
        }], {
            duration: 900
        });
    }
    const levelName = k => session.isExercise(k) ? copyText.exerciceComplementaire : ({
        learn: copyText.pedagogique,
        tech: copyText.technique,
        critical: copyText.critique
    })[level(k)];

    function answerValue(k) {
        if (PROBE_KEYS.includes(k)) return probeAnswer(session.state.caseIndex, k).join(", ");
        if (k === "defence") return defenceFor(session.state.plan);
        if (ID_FIELDS.includes(k)) return caseAnswers(session.auditRows())[ID_FIELDS.indexOf(k)].join(", ");
        if (k === "count37") return String(session.state.proof.filter(r => !r.ok).length);
        return solutions[k];
    }

    function answerLabel(k, v) {
        const node = keyNode(k);
        if (node?.tagName === "SELECT") return [...node.options].find(o => o.value === String(v))?.textContent ||
            copyText.nonRenseigne;
        if (node?.type === "radio") return session.$("game").querySelector('[name="' + k + '"][value="' + v + '"]')
            ?.nextElementSibling?.innerText || copyText.sansChoix;
        return String(v ?? copyText.nonRenseigne);
    }

    function expectedLabel(k) {
        if (k === "defence" && !acceptablePlan(session.state.plan))
            return copyText.revoyezDAbordLePlanningEnQ8;
        if (k === "schedule")
            return copyText.preparerLesSignaturesAppelerLeClientEt;
        const test = transferCase();
        if (test?.key === k) return test.choices ? test.choices[test.answer] : formatExercise(test.answer);
        if (test && k === test.key + copyText.meaning) return test.options[test.right];
        const final = closing.find(([key]) => key === k);
        if (final) return final[2][final[3]];
        const choices = {
            diagnosis: FAULTS[session.state.fault],
            diagnosisMeaning: REPAIRS[session.state.fault],
            talk: copyText.revueCommuneImmediatePrivilegieeUnEcritSuivi,
            path: copyText.calculSurLePosteOuDecisionPar,
            lab: copyText.apresLaPanneLaPieceDe20,
            rows: edge.map(n => mm(n) + " " + verdict(valid(n))).join(" · "),
            packs: copyText.couvrirLes30MesuresLaRelectureLes,
            offer: copyText.proposerUneModificationChiffreeCommuneOuAcceleree,
            counter: copyText.obtenirLesPreuvesDeAEtB,
            choice: copyText.reporterLaReceptionOuLancerUnPilote,
            release: session.state.proof?.some(r => !r.ok) ?
                copyText.maintenirLeBlocagePuisReprendreLaCorrection : copyText.ajouterLeTestEtDemanderLesDeux
        };
        return choices[k] ?? answerLabel(k, answerValue(k));
    }

    function choiceText(k) {
        if (k === "schedule") return planNames(session.state.plan) + " (" + workload(session.state.plan) + " h)";
        if (k === "lab") return session.state.lab ? copyText.repriseDemontreeCle + session.state.lab.id :
            copyText.preuveAFournir;
        if (k === "rows") return session.state.rows.map(([n, v]) => mm(n) + " " + v).join(" · ") || copyText.aucunEssai;
        if (k === "packs") return (session.val(k) || []).map(i => packs[i][0]).join(" + ") || copyText.aucunControle;
        return answerLabel(k, session.val(k));
    }

    function recordedTitle(key) {
        const marker = session.$("num-" + key);
        const heading = marker?.parentElement;
        if (heading?.matches("h3,span,h2")) return heading.textContent.slice(marker.textContent.length).trim();
        return {
            counter: copyText.votreReponseAuFournisseur,
            lab: copyText.essaiDeReprise,
            rows: copyText.mesuresATester,
            packs: copyText.planDEssais,
            offer: copyText.propositionDuFournisseur
        } [key] || "";
    }

    function assemble() {
        const step = session.state.step,
            items = session.grade(),
            keys = questionSets[step];
        const answerGroups = keys.filter(k => keyNode(k)).map(key => {
            const checks = items.filter(x => x.key === key);
            if (!checks.length) throw Error(copyText.corrigeAbsent + key);
            const ok = checks.every(x => x.ok);
            return {
                key,
                step,
                ok,
                impact: ok ? undefined : observedImpact(key, session.state),
                title: recordedTitle(key),
                pending: !ok && (isPendingProof(key, session.state) || (key === "defence" && !acceptablePlan(
                    session.state.plan))),
                chosen: choiceText(key),
                expected: expectedLabel(key),
                why: checks.map(x => (checks.length > 1 ? (x.ok ? "✓ " : copyText.aRevoir) : "") + x.why).join("\n")
            };
        });
        return [...answerGroups, ...items.filter(x => !x.key)];
    }

    function report(results, live = false) {
        return results.map(r => {
            if (!r.key) return h("p", {
                "class": "notice"
            }, [r.why]);
            const {
                step,
                key,
                ok
            } = r, tag = numberFor(step, key);
            const coached = session.state.assisted.has(key) && ok;
            return h("section", {
                "class": ("item correction ") + (ok || r.hypothesis ? "" : "miss"),
                "data-result": key
            }, ["\n   ", h("div", {
                    "class": "qHead"
                }, [h("b", {
                    "class": ok || r.hypothesis ? "good" : "bad"
                }, [tag, " · ", h("span", {
                    "class": "verdict"
                }, [ok ? (coached ? copyText.correctionAppliquee : copyText
                    .valide) : r.hypothesis ? copyText
                    .hypotheseEcarteeApresVerification : r.pending ? copyText
                    .preuveEnAttente : copyText.aRevoir2
                ])]), "\n   ", h("small", {
                    "data-level": level(key)
                }, [levelName(key)]), "\n   ", live && !ok ? jumpButton(key) : ""]), "\n    ", key
                .startsWith("type") ? h("p", null, ["« ", ((objectives[Number(key.slice(4))][0]) ?? ""),
                    " »"
                ]) : "", "\n   ", ok && r.chosen === r.expected ? h("p", null, [words
                    .votreReponseConformeALAttendu, h("strong", null, [((r.chosen) ?? "")])
                ]) : [h("p", null, [words.votreReponse, ((r.chosen) ?? "")]), h("p", null, [h("strong",
                    null, [r.hypothesis ? copyText.pistePourLeProchainEssai : ok ? copyText
                        .critereDeValidation : copyText.reponseAttendue, " · ", ((r
                            .expected) ?? "")
                    ])])], "\n   ", h("details", {
                    open: !ok
                }, [h("summary", null, [words.comprendreLaReponse]), r.why.split("\n").map(line => h("p", null, [line]))])
            ]);
        });
    }
    const jumpButton = k => h("button", {
        "data-jump": k
    }, [words.revoir, numberFor(session.state.step, k)]);

    function failedKeys(results) {
        return ordered(session.state.step, results.filter(x => !x.ok).map(x => x.key))
    }

    function track() {
        if (session.state.won) return;
        const keys = questionSets[session.state.step].filter(k => keyNode(k)),
            last = session.state.reports[session.state.step] || [];
        const count = keys.filter(k => !session.dirty.has(k) && last.some(r => r.key === k && r.ok)).length;
        session.mountView(session.$("progress42"), [h("div", {
            "class": "row"
        }, [h("strong", null, [count, " / ", keys.length, words.reponsesValidees]), h("span", null, [
            session.dirty.size ? copyText.aVerifier : copyText.etape + (session.state
                .step + 1) + " sur 8"
        ])]), h("progress", {
            "aria-label": "Réponses validées",
            "max": keys
                .length,
            "value": count
        })]);
    }

    function keepReview(k) {
        session.state.limit = Math.min(session.state.limit, session.state.step);
        for (let i = session.state.step + 1; i < questionSets.length; i++) {
            if (session.state.reports[i])
                for (const name of questionSets[i]) session.state.edits[i].add(name);
        }
        if (session.state.step === 7 && session.state.finalReady && !finalQuestions[k] && k !== "schedule" && !closing
            .some(([key]) => key === k)) {
            session.state.finalReady = false;
            session.state.proposal = null;
            session.state.plan = [];
            session.state.runs = [];
            session.state.forecast = null;
            session.state.predictedIds = "";
            session.state.argument = null;
            session.state.mismatch = null;
            session.stage.hearing = false;
            for (const name of Object.keys(finalQuestions)) delete session.state.answers[name];
            for (const [key] of closing) delete session.state.answers[key];
        }
        if (k) session.dirty.add(k);
        if (session.state.loop?.step === session.state.step && (session.state.loop.key === k || !session.state.loop
                .key || k === "patch")) session.state.loop = null;
        if (session.state.step === 2 && k !== "lab") session.dirty.add("lab");
        if (k === "offer") session.dirty.add("counter");
        if (k === "patch") {
            session.dirty.add("release");
            session.dirty.add("count37")
        }
        const old = session.$("feedback");
        for (const block of old.querySelectorAll("[data-result]")) {
            const name = block.dataset.result;
            if (!keyNode(name)) {
                block.remove();
                continue
            }
            if (!session.dirty.has(name)) continue;
            block.classList.add("edited");
            block.querySelector(".verdict").textContent = copyText.modifieeAVerifier;
            block.querySelector("p").innerText = copyText.reponsePrecedente + (session.state.reports[session.state.step]
                ?.find(r => r.key === name)?.chosen || "");
        }
        if (old.querySelector(".correction")) {
            const sticky = old.querySelector(".reviewActions");
            if (sticky) session.mountView(sticky, [note(copyText.lesChoixOntChangeLeCorrigePrecedent), button("submit",
                copyText.verifierMesModifications, true)]);
            old.querySelectorAll(".reviewBottom,.opponent").forEach(n => n.remove());
        } else session.mountView(old, "");
        session.mountView(session.$("pending42"), "");
        session.updateQueue(k);
        session.refreshCycle();
        track();
        session.dashboard();
        session.scene(sequence[session.state.limit]);
    }

    function barrier(msg, key) {
        const el = session.$("pending42");
        session.mountView(el, [note(msg), key && keyNode(key) ? jumpButton(key) : ""]);
        el.focus({
            preventScroll: true
        });
        el.scrollIntoView({
            block: "center"
        });
    }

    function applyHelp() {
        if (session.dirty.size) return;
        const keys = failedKeys(session.state.reports[session.state.step]).filter(k => level(k) !== "critical");
        if (!keys.length) return;
        const changes = keys.map(k => numberFor(session.state.step, k) + " · " + choiceText(k) + " → " +
            expectedLabel(k));
        for (const k of keys) {
            session.state.answers[k] = answerValue(k);
            if (!validatedBefore(session.state, session.state.step)) session.state.assisted.add(k)
        }
        if (session.state.step === 2) session.state.lab = null;
        emitEvent(session.state, EVENT.HELP, {
            keys,
            exploration: validatedBefore(session.state, session.state.step)
        });
        session.record(copyText.correctionAccompagnee, changes.join(" / "));
        const technicalHelp = keys.some(k => level(k) === "tech");
        if (technicalHelp && session.transferCases[session.state.step]) session.state.pendingTests.add(session.state
            .step);
        for (const key of keys) session.updateQueue(key);
        session.draw();
        if (technicalHelp) {
            const test = transferCase();
            const target = test?.key || "lab";
            const summary = changes.map(line => h("p", null, [line]));
            barrier([copyText.correctionAppliquee2, summary, h("br"), test ?
                copyText.verifiezVotreMethodeSurUnAutreExemple :
                copyText.refaitesLaDemonstrationDeRepriseSurLe
            ], target);
            return;
        }
        session.submit(true);
    }
    return {
        transferCase,
        planFeedback,
        explainMistake,
        mainCount,
        numberFor,
        keyNode,
        labelQuestions,
        jump,
        levelName,
        answerValue,
        answerLabel,
        expectedLabel,
        choiceText,
        recordedTitle,
        assemble,
        report,
        jumpButton,
        failedKeys,
        track,
        keepReview,
        barrier,
        applyHelp
    };
}
