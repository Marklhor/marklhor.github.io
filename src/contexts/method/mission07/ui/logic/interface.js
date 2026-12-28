import MissionStage from "../MissionStage.vue";
import { interfaceCopy as words } from "../../domain/screen.content";
import { h, shallowReactive } from "vue";
import { interfaceText as copyText } from "../../domain/messages";
import { sequence, titles, intro, money, LIMIT, readMeasure, percent } from "../../domain/domain";
import { page } from "../../domain/page.content";
import { questionSets } from "../../domain/questions";
import { button } from "../fragments/workshop";
import { SERIES, acceptablePlan } from "../../domain/rules";
import { proofComplete } from "../../domain/inquiry";
import { RULE_KEYS } from "../../domain/specification";
export function createInterface(session) {
    function dashboard() {
        const i = session.state.step,
            level = sequence[session.state.limit],
            e = session.estimate(),
            [users, trust] = session.indicators();
        session.showStatus({
            level,
            phase: sequence[i],
            won: session.state.won,
            title: titles[i],
            intro: intro[i],
            stage: session.state.won ? page.done : page.step + " " + (i + 1) + " / " + questionSets.length,
            values: [money(LIMIT.money - e.cost), LIMIT.time - e.days + " j", users + " %", trust + " %"]
        });
    }

    function draw() {
        session.clearLab();
        session.dirty = session.state.edits[session.state.step] || new Set();
        dashboard();
        session.scene(sequence[session.state.limit]);
        session.$("scene").setAttribute("aria-label", copyText.leGardienDesEcarts);
        session.stage = shallowReactive({
            offer: session.val("offer"),
            regression: session.state.regression,
            deal: session.dealView(),
            proof: session.state.proof,
            hearing: session.state.finalReady
        });
        session.refreshImpact();
        session.show(session.$("game"), h(MissionStage, {session, submitLabel: [copyText.confronterLesPreuves,
                    copyText.verifierMonAmdec, copyText.eprouverMaSolution, copyText.executerLePlan,
                    copyText.defendreMaDecision,
                    copyText.verifierLaReprise, copyText.validerLeBilan, session.state.finalReady ?
                    (session.state
                        .proposal ? copyText.confirmerMaDecisionFinale : copyText
                        .presenterMaProposition) :
                    copyText.presenterLesPreuves
                ][session.state.step]}));
        session.labelQuestions();
        session.refreshRules();
        session.track();
        if (!session.state.won && session.state.reports[session.state.step]?.length) session.mountView(session.$(
            "feedback"), h("details", null, [h("summary", null, [words.dernierCorrigeDeCetteEtape]), session
            .report(session
                .state.reports[session.state.step])
        ]));
    }

    function go(i) {
        session.state.step = i;
        draw();
        session.visit(false);
    }

    function feedback(content) {
        session.mountView(session.$("feedback"), content);
        session.$("feedback").focus({
            preventScroll: true
        });
        session.$("feedback").scrollIntoView({
            block: "start"
        });
    }

    function changed(k) {
        session.keepReview(k)
    }

    function submit(assisted = false) {
        const i = session.state.step;
        session.mountView(session.$("pending42"), "");
        if (i === 0 && session.state.met.size !== 3) return session.barrier(
            copyText.ecoutezLesTroisInterlocuteursAvantDeConclure);
        if (i === 3 && !session.state.rows.length) return session.barrier(
            copyText.q41AjoutezVosMesuresEtLeurs, "rows");
        const missing = questionSets[i].filter(k => session.keyNode(k)?.name && (session.val(k) === null || String(
            session.val(k)).trim() === ""));
        if (missing.length) return session.barrier(copyText.reponsesManquantes + missing.map(k => session.numberFor(i,
            k)).join(", "), missing[0]);
        if (i === 1)
            for (const k of ["score0", "score1", "score2", "residual"])
                if (!/^\d+$/.test(session.val(k))) return session.barrier(session.numberFor(i, k) +
                    copyText.entrezUnNombreEntierPositif, k);
        if (i === 2)
            for (const k of ["lo", "hi"])
                if (!readMeasure(session.val(k))) return session.barrier(session.numberFor(i, k) +
                    copyText.entrezUneMesurePositiveAvecAuPlus, k);
        if (i === 6 && !(percent(session.val("ratio")) >= 0 && percent(session.val("ratio")) <= 100)) return session
            .barrier(copyText.q71EntrezUnPourcentageEntre0, "ratio");
        if (i === 7 && !session.state.proof) return session.barrier(
            copyText.q81RejouezLesHuitMesuresAvant, "patch");
        if (i === 7 && !/^\d+$/.test(session.val("count37"))) return session.barrier(
            copyText.q82EntrezLeNombreEntierDe, "count37");
        if (i === 5 && !session.state.tested) return session.barrier(
            copyText.rejouezLesTroisMesuresSurLeBanc, "diagnosisMeaning");
        if (i === 6 && (!session.state.planned || session.state.collection.length !== SERIES.length)) return session
            .barrier(copyText.validezVotrePlanDeControlePuisOuvrez);
        if (i === 7 && session.state.finalReady) {
            if (session.state.mismatch) return session.showHint("reasonHint",
                copyText.expliquezLEcartObserveAvantDeConclure);
            if (session.state.proposal && !proofComplete(session.state)) return session.barrier(
                copyText.essayezVotreRegleDansLesDeuxSens, "policy");
            if (!session.state.plan.length) return session.barrier(copyText.choisissezVosActionsPourOrganiserLaSoiree,
                "schedule");
            if (!session.state.proposal) return session.presentProposal();
            if (acceptablePlan(session.state.plan) && !session.validateArgument()) return;
        }
        session.evaluateDecision(assisted);
    }

    function complete() {
        return questionSets[session.state.step].every(k => !session.keyNode(k)?.name || String(session.val(k) ?? "")
            .trim() !== "")
    }

    function update(el) {
        const k = el.name;
        if (!k) {
            if (["fault", "raw", "unit"].includes(el.id)) {
                session.channel.run++;
                session.mountView(session.$("probe"), "");
                session.$("restore").hidden = true;
                session.$("probeBtn").disabled = false;
            }
            return;
        }
        if (el.type === "checkbox") session.state.answers[k] = [...session.$("game").querySelectorAll(
            "input:checked")].filter(x => x.name === k).map(x => Number(x.value));
        else session.state.answers[k] = el.type === "text" ? el.value.trim() : el.value === "" ? null : Number(el
            .value);
        if (k === "diagnosis" || k === "diagnosisMeaning") {
            session.state.tested = null;
            session.mountView(session.$("benchOutput"), "")
        }
        if (RULE_KEYS.includes(k)) {
            session.resetTrial();
        }
        session.updateAgreement(k);
        if (session.state.step === 2) session.state.lab = null;
        if (k === "path") {
            delete session.state.answers.guard;
            delete session.state.answers.packs;
            session.mountView(session.$("guard"), session.guardField());
            session.mountView(session.$("reserve"), session.reserve())
        }
        if (session.$("missionLab")) session.mountView(session.$("missionLab"), session.labMission());
        session.labelQuestions();
        if (session.$("code")) session.mountView(session.$("code"), session.formula());
        if (session.$("probe") && k !== "packs") session.clearLab();
        if (k === "choice") session.refreshImpact();
        if (k === "patch") {
            session.state.proof = null;
            session.stage.proof = null;
            session.stage.proofHint = "";
        }
        if (session.$("total")) session.mountView(session.$("total"), session.costPanel());
        changed(k);
        session.updateHearing(k);
    }

    function add() {
        const n = readMeasure(session.$("sample").value);
        if (!n || session.state.rows.some(([v]) => v === n)) return session.$("rowError").textContent =
            copyText.mesureDejaPresenteOuInvalideSaisissezUne;
        session.state.rows.push([n, session.$("expected").value]);
        session.state.rows.sort((a, b) => a[0] - b[0]);
        session.$("sample").value = "";
        session.$("rowError").textContent = "";
        session.mountView(session.$("rows"), session.customRows());
        changed('rows');
        session.$("sample").focus();
    }

    function askReset() {
        session.modal([h("h2", null, [words.recommencer]), h("p", null, [words.vosEssaisEtVotreBilanSeront]), button(
            "clear",
            copyText.repartirDeZero, true)])
    }
    return {
        dashboard,
        draw,
        go,
        feedback,
        changed,
        submit,
        complete,
        update,
        add,
        askReset
    };
}
