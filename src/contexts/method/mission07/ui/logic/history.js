import { historyCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { historyText as copyText } from "../../domain/messages";
import { names, mm, sequence } from "../../domain/domain";
import { note, button, detail } from "../fragments/workshop";
import { distinctions } from "../../domain/awards";
import { level } from "../../domain/questions";
import { recordReview, emitEvent, EVENT, validatedBefore } from "../../domain/progress";
import { proposalText } from "../../domain/committee";
import { recoveryStages } from "../../domain/cycles";
import { nextLabels } from "../../domain/interface";
export function createHistory(session) {
    function record(title, text, details = "") {
        session.state.log.push({
            step: session.state.step,
            title,
            text,
            details
        });
        session.setJournalCount(session.state.log.length);
    }

    function journal() {
        const blocks = session.state.log.map(({
                step,
                title,
                text,
                details
            }, n) =>
            h("section", {
                "class": "item"
            }, [h("small", null, [String(n + 1).padStart(2, "0"), " / ", names[step]]), h("h3", null, [((
                title) ?? "")]), h("p", null, [((text) ?? "")]), details]));
        session.modal(
            [h("h2", null, [words.carnetDeDecisions]), h("p", null, [words.lesPlusRecentesFigurentEnPremier]),
                blocks.reverse() || note(copyText.votrePremiereDecisionApparaitraIci)
            ]);
        session.$("modal").scrollTop = 0;
    }

    function snapshot() {
        const inputs = [...session.$("game").querySelectorAll(
            'input:checked, select[name], input[name][type="text"]')];
        return inputs.map(el => el.tagName === "SELECT" ? el.selectedOptions[0].textContent : el.type === "text" ? el
            .closest("label").innerText.trim() + " " + el.value : el.closest("label").innerText.trim()).join(
            " · ");
    }

    function badges() {
        return distinctions(session.state, session.analysisOfPlan().efficient)
    }

    function labMission() {
        return [note([h("strong", null, [words.preuveObligatoire]), words.utilisezLaMesure20201Mm, session.path() ===
            null ? copyText.choisissezDAbordUneArchitecture : session.path() === 1 ?
            copyText.selectionnezReponsePerdueApresEnregistrementPuisEnvoyer :
            copyText.choisissezAncienneRegleSurLePostePuis, copyText.laMachineDoitRefuserLaPieceNok
        ]), session.state.lab ? h("p", {
            "class": "good"
        }, [words.repriseVerifieePourLaConfigurationActuelle]) : ""];
    }

    function traceLab(req, mode, r, retry) {
        if (session.state.step !== 2) return;
        const correct = req.n === 20201 && req.unit === "mm" && session.val("guard") === 0;
        if (!retry) {
            const fault = session.path() === 1 ? mode === "lost" && r.result === copyText.enAttente && !!r.record :
                mode ===
                "stale" && r.result === copyText.bloque && !r.record;
            req.evidence = correct && fault;
        }
        const current = session.channel.book.get(req.id);
        const pass = retry && req.evidence && r.result === "NOK" && current?.n === req.n;
        if (pass) {
            session.keepReview("lab");
            session.state.lab = {
                id: req.id,
                mode: session.path()
            };
            session.mountView(session.$("missionLab"), labMission())
        }
        record(pass ? copyText.repriseVerifiee : copyText.bancDEssai, copyText.cle + req.id + " · " + (req.n === null ?
            copyText.vide : mm(req
                .n)) + " " + req.unit + " · " + r.signal + " · " + r.result + (current ? " · Journal " + mm(
            current.n) : copyText.aucuneTrace));
    }

    function advice(keys, results) {
        const labels = keys.map(k => session.numberFor(session.state.step, k)).join(", ");
        const critical = keys.filter(k => level(k) === "critical");
        const help = keys.filter(k => level(k) !== "critical");
        const main = keys[0];
        const needsConfig = session.state.step === 2 && keys.some(k => k !== "lab");
        const prompt = needsConfig ? copyText.corrigezLaConfigurationAvantDeRefaireL : main ===
            "lab" ? copyText.ilResteADemontrerLaRepriseSur : main === "offer" && session.val("offer") ===
            2 ? copyText.leFournisseurARefuseSelectionnezUneProposition :
            main === "counter" ? copyText.soumettezUnAccordDansLeDelaiEt : main === "refactor" && !session
            .state.regression ? copyText.testezLaModificationSurLesDeuxReferences : results.find(r => r.key === main)
            ?.expected;
        const assisted = help.length > 0;
        const action = assisted ? button("apply", copyText.appliquerLesCorrectionsDisponibles, true) : "";
        return [session.guardian(session.numberFor(session.state.step, main) + " · " + ((prompt) ?? "")), h("div", {
            "class": "reviewActions"
        }, [note([results.every(r => r.ok || r.pending) ? copyText.preuveEnAttente :
            copyText.aRevoir, labels, h("br"), critical.length ?
            copyText.decisionsOuPreuvesAFournirVousMeme + critical.map(k => session.numberFor(
                session.state
                .step, k)).join(", ") :
            copyText.vousPouvezModifierVosChoixOuAppliquer
        ]), h("div", {
            "class": "row"
        }, [session.jumpButton(main), action])])];
    }

    function evaluateDecision(assisted = false) {
        const i = session.state.step,
            results = session.assemble(),
            errors = session.failedKeys(results);
        const deviations = i === 7 ? session.state.proof.filter(r => !r.ok).length : 0;
        const protectedLot = deviations > 0 && Number(session.val("count37")) === deviations && session.val(
            "release") === 1;
        session.dirty.clear();

        if (i === 7 && !errors.length && !session.state.finalReady) {
            recordReview(session.state, results, false, "export");
            session.state.loop = null;
            session.state.queues[i] = [];
            emitEvent(session.state, EVENT.EXPORT_OK, {
                proof: session.state.proof
            });
            session.state.finalReady = true;
            session.state.reports[i] = results;
            record(copyText.contreEpreuveReussie, copyText.huitTracesFidelesAvisAuClientEn);
            session.draw();
            session.jump("verdict");
            return;
        }
        if (protectedLot && errors.every(key => key === "patch")) {
            results.find(row => row.key === "patch").hypothesis = true;
            session.state.loop = {
                step: i,
                message: copyText.verifierPreparer + deviations +
                    copyText.ecartsModifiezLHypotheseEnQ81
            };
            session.state.queues[i] = [];
            emitEvent(session.state, EVENT.HOLD, {
                deviations,
                patch: session.val("patch")
            });
            if (!session.state.holds.includes(session.val("patch"))) session.state.holds.push(session.val("patch"));
            const text = copyText.vousAvezIdentifieLes + deviations +
                copyText.ecartsEtMaintenuLeBlocageCetteDecision;
            record(copyText.blocageJustifie, snapshot(), note(text));
            session.state.proof = null;
            delete session.state.answers.patch;
            delete session.state.answers.release;
            delete session.state.answers.count37;
            session.draw();
            session.stage.proofHint = copyText.lotEnAttenteModifiezLaCorrectionEt;
            session.state.reports[i] = results;
            for (const key of ["patch", "count37", "release"]) session.dirty.add(key);
            session.track();
            session.refreshCycle();
            session.feedback([session.guardian(
                copyText.vousAvezRaisonDeMeBloquerQuelle, true), note(
                text), session.jumpButton("patch"), session.report(results, true)]);
            return;
        }
        const pass = !errors.length;
        if (i === 7 && pass) {
            emitEvent(session.state, EVENT.FINAL, {
                plan: session.state.plan,
                answers: session.state.answers
            });
            record(copyText.avisAvantLeRappel, proposalText(session.state))
        }
        const exploration = validatedBefore(session.state, i);
        session.state.loop = null;
        session.state.queues[i] = [...errors].sort((a, b) => (recoveryStages[a] ?? 0) - (recoveryStages[b] ?? 0));
        const previous = session.state.log.filter(x => x.step === i && x.title === copyText.decisionARevoir).at(-1);
        const context = previous ? detail(copyText.comparerAMaTentativePrecedente, ((previous.text) ?? "")) : "";
        const pending = !pass && results.every(r => r.ok || r.pending);
        recordReview(session.state, results, assisted, i === 7 ? "committeeReview" : null);
        session.state.reports[i] = results;
        record(exploration ? (pass ? copyText.nouvelEssaiValide : copyText.nouvelEssaiARevoir) : pass ? copyText
            .etapeValidee :
            pending ? copyText.preuveAttendue : copyText.decisionARevoir, snapshot(),
            h("details", null, [h("summary", null, [words.relireLeCorrige]), session.report(results)]));
        if (pass) {
            session.state.limit = Math.max(session.state.limit, i + 1);
            if (i === 7) {
                session.openRiskReview();
                return
            }
        }
        session.dashboard();
        session.scene(sequence[session.state.limit]);
        session.track();
        session.refreshCycle();
        if (pass && assisted) {
            session.go(i + 1);
            return
        }
        const replies = [copyText.vousAvezRetrouveLesPiecesQuiN, copyText.lePremierBouclierCede,
            copyText.votrePosteASurmonteLaPanne, copyText.lesPreuvesSontLaLeClientVeut,
            copyText.deuxReferencesSousControleAttendonsLaMise,
            copyText.vousAvezPreserveLesTracesEtDans,
            copyText.encoreUneEpreuveFaitesMoiRelireCet
        ];
        const top = pass ? [session.guardian(replies[i], true), h("div", {
            "class": "reviewActions"
        }, [button("next",
            nextLabels[i], true)])] : advice(errors, results);
        const bottom = pass ? button("next", nextLabels[i], true) : h("div", {
            "class": "row"
        }, [session.jumpButton(errors[
            0]), errors.every(k => level(k) !== "critical") ? button("apply",
            copyText.appliquerLesCorrectionsDisponibles, true) : ""]);
        session.feedback([top, context, session.report(results, true), h("div", {
            "class": "reviewBottom"
        }, [bottom])]);
    }

    function scorecard() {
        return session.debrief()
    }
    return {
        record,
        journal,
        snapshot,
        badges,
        labMission,
        traceLab,
        advice,
        evaluateDecision,
        scorecard
    };
}
