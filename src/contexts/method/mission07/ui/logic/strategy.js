import { h } from "vue";
import { strategyText as copyText } from "../../domain/messages";
import { packs, money } from "../../domain/domain";
import { note, costText, choice } from "../fragments/workshop";
import { inspectRevision, negotiate } from "../../domain/workshopChecks";
import { proposals, tariffs } from "../../domain/strategy";
import { emitEvent, EVENT } from "../../domain/progress";
export function createStrategy(session) {
    function analysisOfPlan() {
        const selected = session.val("packs") || [];
        const sufficient = list => session.requirements().every(k => session.coverage(list).has(k));
        const options = [
                [0, 1],
                [6]
            ].flatMap(a => [
                [2, session.path() === 1 ? 4 : 3],
                [7]
            ].map(b => [...a, ...b]))
            .map(list => ({
                list,
                ...session.estimate(false, list)
            })).filter(x => x.fits);
        const now = session.estimate();
        const dominates = (a, b) => a.cost <= b.cost && a.days <= b.days && (a.cost < b.cost || a.days < b.days);
        const alternatives = options.filter(a => dominates(a, now));
        return {
            options,
            complete: sufficient(selected),
            efficient: sufficient(selected) && now.fits && !alternatives.length,
            alternatives
        };
    }

    function costPanel() {
        const a = analysisOfPlan(),
            e = session.estimate();
        let message = copyText.ilManqueDesPreuvesComparezLesExigences;
        if (a.complete) {
            message = a.efficient ?
                copyText.pourCesEssaisPayerMoinsImposeD :
                copyText.couvertureCompleteVerifiezLeCoutDesDoublons;
            if (a.alternatives.length) {
                const best = a.alternatives.sort((x, y) => x.cost - y.cost)[0];
                message += copyText.avec + best.list.map(i => packs[i][0]).join(" + ") + copyText.vousEconomisez +
                    money(e
                        .cost - best.cost) + " et " + (e.days - best.days) + copyText.jSurLeMemePerimetreObligatoire;
            }
        }
        return note([costText(e), h("br"), message]);
    }

    function compare() {
        if (session.val("refactor") === null) return session.stage.regressionHint =
            copyText.choisissezLaModificationAEssayer;
        session.state.regression = inspectRevision(session.val("refactor"));
        const anomalies = session.state.regression.filter(x => x.expected !== x.actual).length;
        if (session.state.regression.some(r => r.ref === "A" && r.expected !== r.actual)) emitEvent(session.state,
            EVENT.REGRESSION, {
                anomalies,
                source: "modelA"
            });
        session.record(copyText.revueDeCode, [copyText.limitesRemplacees, copyText.profilsSepares, copyText
            .affichageSeul
        ][session.val(
            "refactor")] + " · " + anomalies + copyText.ecartSSur8);
        session.stage.regression = session.state.regression;
        session.changed('refactor');
    }

    function sign() {
        const offer = session.val("offer");
        const counter = session.val("counter");
        const agreement = negotiate(offer, counter);
        if (!agreement) {
            session.stage.deal = copyText.choisissezVotreReponseAuFournisseur;
            return;
        }
        const { allowed, cost, days, late, trust } = agreement;
        session.state.contract = allowed ? { cost, days, trust } : null;
        const message = money(cost) + " · " + days + " j. " + (allowed ?
            copyText.accordObtenuAvecMaintienDeTousLes : late ?
            copyText.leClientRefuseCeDelaiProposezUn :
            copyText.leClientVeutVerifierQueLaBague);
        emitEvent(session.state, allowed ? EVENT.SIGNED : EVENT.REJECTED, {
            cost,
            days
        });
        session.record(copyText.negociation, proposals[offer].title + ". " + tariffs[counter].title + ". " + message);
        session.stage.deal = message;
        refreshImpact();
        session.changed('counter');
    }

    function dealView() {
        return session.state.contract ? copyText.avenantAccepte + money(session.state.contract.cost) + " · " +
            session.state.contract.days + copyText.jLesControlesDeAEtB : ""
    }

    function refreshImpact() {
        session.stage.choice = session.val("choice");
        session.stage.impact = session.stage.choice === null ? "" : session.impact();
    }

    function updateAgreement(k) {
        if (k === "refactor") {
            session.state.regression = null;
            session.stage.regression = null;
            session.stage.regressionHint = "";
        }
        if (k === "offer" || k === "counter") {
            session.state.contract = null;
            session.stage.deal = "";
            if (k === "offer") {
                delete session.state.answers.counter;
                session.stage.offer = session.val("offer");
                session.record(copyText.proposition, proposals[session.val("offer")].title + ". " + proposals[session
                    .val(
                        "offer")].reply);
            }
            refreshImpact();
        }
    }
    return {
        analysisOfPlan,
        costPanel,
        compare,
        sign,
        dealView,
        refreshImpact,
        updateAgreement
    };
}
