import { documentView } from "./fragments/documents";
import { sessionCopy as words } from "../domain/screen.content";
import { h } from "vue";
import { sessionText as copyText } from "../domain/messages";
import { missionSteps } from "./steps";
import { initial } from "../domain/domain";
import { FAULTS } from "../domain/rules";
import { emitEvent, EVENT } from "../domain/progress";
import { PRACTICE_DATA, makeExercises } from "../domain/practice";

import { CASES } from "../domain/inquiry";
import { createDecisionCopy } from "./logic/decision-copy";
import { createCheckpointUi } from "./logic/checkpoint-ui";
import { createFollowUp } from "./logic/follow-up";
import { createReturnUi } from "./logic/return-ui";
import { createRevisionUi } from "./logic/revision-ui";
import { createQualityUi } from "./logic/quality-ui";
import { createCatalogue } from "./logic/catalogue";
import { createSimulationLab } from "./logic/simulation-lab";
import { createReportModel } from "./logic/report-model";
import { createBook } from "./logic/book";
import { createInquiry } from "./logic/inquiry";
import { createCeremony } from "./logic/ceremony";
import { createToolbar } from "./logic/toolbar";
import { createProgress } from "./logic/progress";
import { createPractice } from "./logic/practice";
import { createInvestigation } from "./logic/investigation";
import { createHearing } from "./logic/hearing";
import { createCommittee } from "./logic/committee";
import { createExplanations } from "./logic/explanations";
import { createCycles } from "./logic/cycles";
import { createSkills } from "./logic/skills";
import { createPresentation } from "./logic/presentation";
import { createDomain } from "./logic/domain";
import { createDocuments } from "./logic/documents";
import { createGuardian } from "./logic/guardian";
import { createWorkshop } from "./logic/workshop";
import { createSimulation } from "./logic/simulation";
import { createReview } from "./logic/review";
import { createStrategy } from "./logic/strategy";
import { createHistory } from "./logic/history";
import { createQuestions } from "./logic/questions";
import { createInterface } from "./logic/interface";
import { createVoice } from "./logic/voice";
export function createSession(host, view) {
    const session = {
        host,
        ...view
    };
    Object.assign(session, createDecisionCopy(session));
    Object.assign(session, createCheckpointUi(session));
    Object.assign(session, createFollowUp(session));
    Object.assign(session, createReturnUi(session));
    Object.assign(session, createRevisionUi(session));
    Object.assign(session, createQualityUi(session));
    Object.assign(session, createCatalogue(session));
    Object.assign(session, createSimulationLab(session));
    Object.assign(session, createReportModel(session));
    Object.assign(session, createBook(session));
    Object.assign(session, createInquiry(session));
    Object.assign(session, createCeremony(session));
    Object.assign(session, createToolbar(session));
    Object.assign(session, createProgress(session));
    Object.assign(session, createPractice(session));
    Object.assign(session, createInvestigation(session));
    Object.assign(session, createHearing(session));
    Object.assign(session, createCommittee(session));
    Object.assign(session, createExplanations(session));
    Object.assign(session, createCycles(session));
    Object.assign(session, createSkills(session));
    Object.assign(session, createPresentation(session));
    Object.assign(session, createDomain(session));
    Object.assign(session, createDocuments(session));
    Object.assign(session, createGuardian(session));
    Object.assign(session, createWorkshop(session));
    Object.assign(session, createSimulation(session));
    Object.assign(session, createReview(session));
    Object.assign(session, createStrategy(session));
    Object.assign(session, createHistory(session));
    Object.assign(session, createQuestions(session));
    Object.assign(session, createInterface(session));
    Object.assign(session, createVoice(session));
    session.state = initial();
    session.currentDoc = 0;
    session.seen = new Set();
    session.variant = Math.floor(Math.random() * PRACTICE_DATA.length);
    session.transferCases = makeExercises(session.variant);
    session.dirty = session.state.edits[0];
    session.steps = missionSteps;
    session.actions = {
        download: () => session.downloadBook(false),
        fullBook: () => session.downloadBook(true),
        compareEdges: session.compareEdges,
        explain: session.explainTrial,
        apply: session.applyHelp,
        journal: session.journal,
        toLab: () => session.$("missionLab").scrollIntoView({
            block: "center"
        }),
        submit: session.submit,
        probe: () => session.probe(false),
        restore: () => session.probe(true),
        add: session.add,
        back: () => session.go(session.state.step - 1),
        retry: () => session.visit(false),
        next: () => session.go(session.state.step + 1),
        reset: session.askReset,
        award: () => session.celebrate(),
        clear() {
            session.$("modal").close();
            session.variant = (session.variant + 1) % PRACTICE_DATA.length;
            session.transferCases = makeExercises(session.variant);
            const previousFault = session.state.fault,
                previousCase = session.state.caseIndex;
            session.state = initial();
            session.state.caseIndex = (previousCase + 1) % CASES.length;
            session.state.fault = (previousFault + 1) % FAULTS.length;
            session.setJournalCount(0);
            session.seen.clear();
            session.showDoc(0);
            session.switchPane(false);
            session.draw();
            session.host.scrollIntoView()
        }
    };
    session.host.addEventListener("change", event => {
        const field = event.target;
        if (!field.matches('select[id^="qc-"]')) return;
        field.nextElementSibling.textContent = field.value ? field.selectedOptions[0].textContent : "";
    });
    session.host.addEventListener("change", event => {
        const id = event.target.dataset.plan;
        if (!id) return;
        session.state.plan = Array.from(session.$("game").querySelectorAll("[data-plan]:checked"), el => el
            .dataset.plan);
        session.$("planCost").textContent = session.planCost();
        session.changed("schedule");
        if (session.state.proposal) {
            session.dirty.add("defence");
            session.updateQueue("defence");
            session.refreshCycle();
            session.track();
        }
    });
    session.host.addEventListener("click", event => {
        const choice = event.target.closest("[data-edge]");
        if (!choice) return;
        if (choice.dataset.edge !== "1") {
            session.$("edgeHint").textContent =
                copyText.regardezLaPremiereEtLaDerniereLigne;
            return;
        }
        emitEvent(session.state, EVENT.INTERPRETED);
        session.record(copyText.essaiAuxLimites,
            copyText.vousAvezExpliquePourquoiUnePieceTrop
        );
        session.mountView(session.$("edgeQuiz"), session.edgeQuiz());
    });
    session.host.addEventListener("click", event => {
        const choice = event.target.closest("[data-cycle]");
        if (choice) session.refreshCycle(Number(choice.dataset.cycle));
        const action = event.target.closest("[data-focus-action]");
        if (!action) return;
        const target = action.dataset.focusAction === "series" ? session.$("series").querySelector("button") :
            session.$("game").querySelector('[data-action="' + action.dataset.focusAction + '"]');
        target?.scrollIntoView({
            block: "center"
        });
        target?.focus({
            preventScroll: true
        });
    });
    session.host.addEventListener("click", event => {
        const btn = event.target.closest("[data-jump]");
        if (btn) session.jump(btn.dataset.jump);
    });
    session.host.addEventListener("click", ev => {
        const btn = ev.target.closest("button");
        if (!btn || btn.disabled) return;
        const {
            remove,
            doc,
            action,
            nav,
            proof
        } = btn.dataset;
        if (nav !== undefined) session.go(+nav);
        if (doc !== undefined) session.showDoc(+doc);
        if (proof !== undefined) session.dossier(+proof);
        if (btn.dataset.run) session.runInquiry(btn.dataset.run);
        if (action) session.actions[action]();

        if (remove !== undefined) {
            session.state.rows.splice(+remove, 1);
            session.mountView(session.$("rows"), session.customRows());
            session.changed('rows')
        }
    });
    session.$("game").addEventListener("input", e => session.update(e.target));
    session.$("game").addEventListener("keydown", e => {
        if (e.key === "Enter" && e.target.id === "sample") session.add();
        if (e.key === "Enter" && e.target.id === "raw") session.probe()
    });
    session.setupTools();
    session.$("rules").onclick = () => session.modal(
        [h("h2", null, [words.uneMissionQuatreBoucliers]), h("p", null, [words
            .preparerRealiserVerifierAjusterLesHuit
        ]), h("p", null, [words.ouvrezLesNeufPiecesAGauche, session.mainCount(), words
            .questionsPrincipalesAPartirDeJ
        ]), h("p", null, [words.lesCoutsEtLesDureesSont]), h("p", null, [words
            .lesIndicateursHumainsSontDesPoints
        ]), h("p", null, [words.lesEssaisExploratoiresEtUnBlocage])]
    );
    session.$("history").onclick = session.journal;
    session.$("reset").onclick = session.askReset;
    session.$("zoom").onclick = () => {
        session.mountView(session.$("content"), documentView(session.currentDoc));
        session.$("modal").showModal();
        session.$("modal").scrollTop = 0;
    };
    session.$("prev").onclick = () => session.showDoc(session.currentDoc - 1);
    session.$("next").onclick = () => session.showDoc(session.currentDoc + 1);
    session.$("seeDocs").onclick = () => session.visit(true);
    session.$("seePlay").onclick = () => session.visit(false);
    session.showDoc(0);
    session.switchPane(false);
    session.draw();
    session.bindVoice();
    return session;
}
