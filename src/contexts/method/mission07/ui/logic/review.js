import { reviewCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { orderedList } from "../fragments/workshop";
import { reviewText as copyText } from "../../domain/messages";
import {
    objectives,
    plan,
    risks,
    readMeasure,
    mm,
    verdict,
    packs,
    money,
    percent,
    personal,
    names,
    paths,
    decisions
 } from "../../domain/domain";
import { riskScore } from "../../domain/assessment";
import { edge, valid } from "../../domain/specification";
import { STATIONS, FAULTS, REPAIRS, observedRate, acceptablePlan, planFeedbackText } from "../../domain/rules";
import { exerciseMatches } from "../../domain/practice";
import { closing } from "../../domain/presentation";
import { summarySection, specialty, scoreTiles } from "../fragments/review";
import { note, button, costText } from "../fragments/workshop";
import { activityLabel } from "../../domain/progress";
import { outcomeSummary } from "../../domain/report-model";
import { guardianLine, returnEvidence, personalReview } from "../../domain/decision-copy";
import { summaryCopy } from "../../domain/quality-copy";
export function createReview(session) {
    function grade() {
        const results = [];

        function check(key, ok, why) {
            if (!ok) why = session.explainMistake(key) + why;
            results.push({
                key,
                ok,
                why,
                step: session.state.step,
                chosen: key && !ok ? session.choiceText(key) : ""
            })
        }

        function select(k, valid, reasons) {
            check(k, valid.includes(session.val(k)), reasons[session.val(k)])
        }
        switch (session.state.step) {
            case 0:
                session.assessQuestion("talk", check);
                session.assessQuestion("need", check);
                objectives.forEach(([text, type], i) => check("type" + i, session.val("type" + i) === i, [
                    copyText.cEstCeQueLOperateurDoit,
                    copyText.leContratDonneLesDimensionsPrecisesA,
                    copyText.leDixiemeEstUnChoixDuFournisseur
                ][i]));
                plan.forEach(([q, opts, right, why], i) => check("q" + i, session.val("q" + i) === right, why[session
                    .val("q" + i)] + (session.val("q" + i) === right ? "" : " " + why[right])));
                check("", true,
                    copyText.sur30Pieces13SontHorsCote
                );
                break;
            case 1:
                session.assessQuestion("cause", check);
                session.assessQuestion("effect", check);
                session.assessQuestion("prevent", check);
                risks.forEach(([label, g, f, d], i) => check("score" + i, Number(session.val("score" + i)) ===
                    riskScore([g, f, d]), label + " · " + g + " × " + f + " × " + d + " = " + riskScore([g, f,
                        d
                    ]) + "."));
                check("priority", session.val("priority") === 0,
                    copyText.laLiberationATortCumuleLaGravite
                );
                session.assessQuestion("control", check);
                session.assessQuestion("tie", check);
                check("residual", Number(session.val("residual")) === 10,
                    "5 × 2 × 1 = 10. La gravité potentielle demeure. Cette baisse estimée reste à confirmer par des essais."
                );
                break;
            case 2: {
                check("lab", !!session.state.lab,
                    copyText.leBancDoitProuverLaRepriseSur
                );
                const run = session.testPack();
                check("path", session.path() !== 2, [
                    copyText.chaqueMachineDecideSeuleSiElleUtilise,
                    copyText.cEstLeServeurQuiDecideTant,
                    copyText.changerLEcranNeChangePasLe
                ][session.path()]);
                check("precision", session.val("precision") === 1,
                    copyText.comparezLaMesureBruteArrondirAuDixieme + run[0][1]);
                check("lo", readMeasure(session.val("lo")) === 19800, copyText.laBorneBasseEst200200);
                check("left", session.val("left") === 0, copyText.laValeur19800EstConformeChoisissez);
                check("right", session.val("right") === 0, copyText.laValeur20200EstConformeChoisissez);
                check("hi", readMeasure(session.val("hi")) === 20200, copyText.laBorneHauteEst200200);
                check("display", session.val("display") === 1,
                    copyText.exposezLeMilliemeLUniteLesBornes
                );
                check("journal", run[1][0], run[1][1] +
                    copyText.gardezLesMilliemesLUniteLeMotif
                );
                check("input", run[2][0], run[2][1] +
                    ". Une entrée invalide doit bloquer avant le calcul. NOK est un verdict sur une pièce réellement mesurée."
                );
                check("guard", session.val("guard") === 0, session.path() === 1 ?
                    copyText.reutiliserLeDernierVerdictRevientAJuger :
                    copyText.verrouillezLePostePerimeUneMemePiece
                );
                break;
            }
            case 3: {
                const missing = edge.filter(n => !session.state.rows.some(r => r[0] === n));
                check("rows", !missing.length, missing.length ? copyText.casManquantsEnMm + missing.map(mm).join(
                    ", ") : copyText.lesDeuxBornesEtLeursQuatreVoisins);
                for (const [n, pred] of session.state.rows) {
                    const expected = verdict(valid(n)),
                        actual = session.runRule(n);
                    check("rows", expected === pred && actual === expected, mm(n) + copyText.mmPrevu + pred +
                        ", obtenu " + actual + copyText.reference + expected + ". " + (valid(n) ?
                            copyText.dansLaPlageBornesIncluses : copyText.horsDeLaPlageSignee));
                }
                const outcome = session.testPack(),
                    proofs = session.coverage(),
                    safety = session.path() === 1 ? 4 : 3;
                outcome[safety] = session.outageTest();
                outcome.push([outcome[0][0] && outcome[1][0], outcome[0][1] + " " + outcome[1][1]], [outcome[2][0] &&
                    outcome[safety][0], outcome[2][1] + " " + outcome[safety][1]
                ]);
                packs.forEach(([title], i) => {
                    const needed = session.requirements().includes(i);
                    const [pass, text] = outcome[i];
                    check("packs", session.has(i) ? pass : !needed || proofs.has(i), title + " · " + (session
                        .has(i) ? text : proofs.has(i) ? copyText.couvertParUneCampagne : needed ?
                        copyText.controleManquant : copyText.facultatifIci) + " " + [
                        copyText.verifiezAussiLesConformesPourEviterUne,
                        copyText.relisezLesDonneesApresFermetureLEcran,
                        copyText.uneSaisieInvalideNeDoitProduireAucun,
                        copyText.leCalculLocalExigeUneVersionA,
                        copyText.lApiDoitSeBloquerSansReponse,
                        copyText.laRepetabiliteAuCentreNeValidePas,
                        copyText.leParcoursGroupeDecisionEtPersistance,
                        copyText.laCampagneCouvreLEntreeEtLa
                    ][i]);
                });
                check("", true, session.analysisOfPlan().efficient ?
                    copyText.vousCouvrezLesRisquesAucunAutrePlan :
                    copyText.analyseEconomique + (session.analysisOfPlan().complete ?
                        copyText.comparezLesCampagnesPourEviterDesEssais :
                        copyText.evaluezLeCoutApresAvoirCouvertLes));
                check("packs", session.estimate().fits, session.planFeedback());
                break;
            }
            case 4:
                session.assessQuestion("review", check);
                session.assessQuestion("refactor", check);
                check("offer", session.val("offer") !== 2,
                    copyText.leChangementDoitEtreChiffreEtAccepte);
                if (session.val("offer") !== 2) check("counter", !!session.state.contract, session.state.contract ?
                    copyText.leFournisseurAccepte + money(session.state.contract.cost) + " et " + session.state
                    .contract.days + copyText.jLesDeuxReferencesRestentCouvertes :
                    copyText.leFournisseurAttendUnAccordDe2
                );
                select("choice", [1, 2], [
                    copyText.leBancNeRemplaceNiLeTri,
                    copyText.leReportProtegeLesUtilisateursIlImpose,
                    copyText.lePiloteResteIsoleDeLaSerie,
                    copyText.uneReserveDocumentaireNeProtegePasDes
                ]);
                session.assessQuestion("proof", check);
                break;
            case 5:
                check("diagnosis", session.val("diagnosis") === session.state.fault,
                    copyText.laPremierePerteApparaitIci + STATIONS[session.state.fault] +
                    ". La cause simulée est " + FAULTS[session.state.fault].toLowerCase() + ".");
                check("diagnosisMeaning", session.val("diagnosisMeaning") === session.state.fault && !!session.state
                    .tested?.every(r => r.ok),
                    copyText.apresLaCorrectionLesTroisMesuresDoivent + REPAIRS[
                        session.state.fault] + ".");
                session.assessQuestion("stop", check);
                session.assessQuestion("fix", check);
                break;
            case 6:
                check("ratio", percent(session.val("ratio")) === observedRate,
                    copyText.uneDivergenceSur120160220500
                );
                session.assessQuestion("close", check);
                session.assessQuestion("owner", check);
                break;
            case 7: {
                const count = session.state.proof.filter(r => !r.ok).length;
                session.assessQuestion("patch", check);
                check("count37", Number(session.val("count37")) === count, copyText.lesHuitPairesDonnent + count +
                    copyText.differenceSComparezLesMesuresMemeSi);
                check("release", session.val("release") === (count ? 1 : 2), count ?
                    copyText.vousDevezMaintenirLeBlocagePuisEssayer :
                    copyText.lesHuitMesuresSontExactesConservezLes
                );
                break;
            }

        }
        const test = session.transferCase();
        if (test) {
            check(test.key, exerciseMatches(test, session.val(test.key)), test.why);
            const meaning = test.key + copyText.meaning;
            check(meaning, session.val(meaning) === test.right, test.reason);
        }
        if (session.state.step === 7 && session.state.finalReady) session.assessHearing(check);
        if (session.state.step === 7 && session.state.finalReady) check("schedule", acceptablePlan(session.state
            .plan), planFeedbackText(session.state.plan));
        if (session.state.step === 7 && session.state.finalReady)
            for (const [key, , options, right, why] of closing) check(key, session.val(key) === right, why);
        if (session.state.step >= 4 && session.state.contract) results.push({
            ok: true,
            why: copyText.consequenceDeVotreAccord + money(session.state.contract.cost) + " et " + session
                .state.contract.days +
                copyText.jEnPlusDuBancIlFaudra
        });
        if (session.state.step === 7 && session.state.holds.length) results.push({
            ok: true,
            why: copyText.votreBlocagePrecedentAEmpecheLaSortie
        });
        results.push({
            ok: true,
            why: copyText.monRaisonnement + personal[session.state.step]
        });
        return results;
    }

    function summary() {
        const proofs = session.state.reports.map((r, i) => summarySection(names[i], [note(activityLabel(session.state,
            i)), session.report(r)]));
        const intro = [h("div", {
                "class": "eyebrow"
            }, [words.missionAccomplie]), h("h2", null, [specialty()]), h("p", null, [outcomeSummary(session
                .state)]), h("p", null, [guardianLine(session.state.batch)]), session
            .state.recheck ? [note(session.state.updateResult), note(returnEvidence(session.state))] : "", session
            .scoreGroups(session.state).map(scoreTiles), note(personalReview(session.state))
        ];
        const actions = h("div", {
            "class": "row"
        }, [button("download", copyText.telechargerLaSynthese, true), button("fullBook",
            copyText.avecLesCorrigesEnAnnexe), button("award", copyText.rejouerLaVictoire)]);
        const decisionPanel = [h("p", null, [paths[session.path()][0], " · ", decisions[session.val("choice")][0],
            "."]), costText(session.estimate()), session.scorecard(), note(session.impact())
        ];
        return [intro, actions, summarySection(copyText.commentJAiProgresse, [orderedList(session.assessmentSummary(
            session.state)), note(summaryCopy.metrics)]), summarySection(copyText.mesDistinctions + session
            .playerAwards().length, session.trophyList()), summarySection(copyText.monArbitrageEtMesCompetences,
            decisionPanel, "summaryEvidence"), summarySection(copyText.mesPreuvesEtLesCorriges, proofs), h(
            "div", {
                "class": "row"
            }, [button("journal", copyText.consulterLeJournal), button("reset", copyText.nouvellePartie)]), h(
            "p", null, [summaryCopy.print])];
    }
    return {
        grade,
        summary
    };
}
