import { simulationCopy as words } from "../../domain/screen.content";
import { h } from "vue";
import { simulationText as copyText } from "../../domain/messages";
import { verdict, measure, readMeasure, mm, trial37 } from "../../domain/domain";
import { valid } from "../../domain/specification";
import { note, button } from "../fragments/workshop";
export function createSimulation(session) {
    function transmit(request, mode, journal) {
        const {
            id,
            n,
            unit
        } = request;
        const remote = session.path() === 1;
        const stale = mode === "stale" && !remote;
        const outage = mode === "offline" && remote;
        const guarded = session.val("guard") === 0;
        if (outage || stale) {
            if (guarded) return {
                signal: outage ? copyText.apiInjoignable : copyText.versionPerimee,
                result: copyText.bloque,
                record: null
            };
            const result = remote ? "OK" : n === null || unit !== "mm" ? copyText.bloque : verdict(measure(n).ok);
            return {
                signal: remote ? copyText.ancienOkReutilise : copyText.ancienCalculArrondi,
                result,
                record: null
            };
        }
        const existing = journal.get(id);
        const result = session.runRule(n, unit);
        const record = existing || {
            n: session.stored(n),
            result
        };
        if (result !== copyText.bloque && !existing) journal.set(id, record);
        const lost = remote && mode === "lost";
        return {
            signal: lost ? copyText.reponsePerdue : existing ? copyText.cleDejaTraitee : remote ? copyText
                .reponseRecue : copyText.calculLocal,
            result: lost ? copyText.enAttente : result,
            record: journal.get(id)
        };
    }

    function outageTest() {
        const journal = new Map(),
            api = session.path() === 1,
            req = {
                n: 20201,
                unit: "mm",
                id: 1
            };
        const stop = transmit(req, api ? "offline" : "stale", journal);
        const rejected = stop.result === copyText.bloque && !journal.size;
        const first = transmit(req, api ? "lost" : "normal", journal);
        const retry = transmit(req, "normal", journal);
        return [rejected && retry.result === "NOK" && journal.size === 1 && (!api || first.result === copyText
                .enAttente),
            (api ? copyText.coupure : copyText.versionPerimee) + " → " + stop.result + ". Après reprise → " + retry
            .result +
            ". " + journal.size + copyText.enregistrementPourCeNumeroDEnvoi
        ];
    }
    const channel = {
        book: new Map(),
        pending: null,
        id: 0,
        run: 0
    };

    function clearLab() {
        channel.run++;
        channel.book.clear();
        channel.pending = null;
        if (session.$("probe")) {
            session.mountView(session.$("probe"), "");
            session.$("probeBtn").disabled = false;
            session.$("restore").hidden = true;
        }
    }

    function lab() {
        return h("section", {
            "class": "benchBox"
        }, [h("h3", null, [words.bancInteractif]), session.state.step === 2 ? h("div", {
            "id": "missionLab"
        }, [session.labMission()]) : "", h("p", null, [words.suivezLaPieceDuChampDe]), "\n ", h("div", {
            "class": "bench"
        }, [h("input", {
            "aria-label": "Diamètre libre",
            "id": "raw",
            "value": "20,201",
            "inputmode": "decimal"
        }), h("select", {
            "id": "unit",
            "aria-label": "Unité"
        }, [h("option", null, [words.mm]), h("option", null, [words.po])])]), "\n ", h("select", {
            "id": "fault",
            "aria-label": "Incident à provoquer"
        }, [h("option", {
            "value": "normal"
        }, [words.fonctionnementNormal]), h("option", {
            "value": "offline"
        }, [words.coupureAvantEnvoi]), h("option", {
            "value": "lost"
        }, [words.reponsePerdueApresEnregistrement]), h("option", {
            "value": "stale"
        }, [words.ancienneRegleSurLePoste])]), "\n ", h("div", {
            "class": "row"
        }, [h("button", {
            "id": "probeBtn",
            "data-action": "probe"
        }, [words.envoyerLaMesure]), h("button", {
            "id": "restore",
            "data-action": "restore",
            "hidden": true
        }, [words.retablirEtRenvoyer])]), h("div", {
            "id": "probe",
            "role": "status"
        })]);
    }
    async function probe(retry = false) {
        const raw = session.$("raw").value.trim(),
            n = readMeasure(raw),
            out = session.$("probe");
        if (raw && !n) {
            out.textContent = copyText.mesureInvalideSaisissezUneValeurPositiveAvec;
            return
        }
        if ((session.state.step === 2 && !session.complete()) || !readMeasure(session.val("lo")) || !readMeasure(
                session.val("hi"))) {
            out.textContent = copyText.completezLaConfigurationAvantLeTest;
            return
        }
        const request = retry ? channel.pending : {
            id: ++channel.id,
            n,
            unit: session.$("unit").value
        };
        if (!request) return;
        const token = ++channel.run;
        const mode = retry ? "normal" : session.$("fault").value;
        if (retry) session.$("fault").value = "normal";
        channel.pending = null;
        session.$("restore").hidden = true;
        session.$("probeBtn").disabled = true;
        const remote = session.path() === 1,
            offline = mode === "offline",
            lost = mode === "lost";
        const r = transmit(request, mode, channel.book);
        const input = request.n === null ? copyText.vide : mm(request.n) + " " + request.unit;
        const display = request.n === null || request.unit !== "mm" ? copyText.entreeAVerifier : session.val(
            "display") === 1 ? input : mm(Math.round(request.n / 100) * 100).slice(0, -2) + " mm";
        const expected = request.n === null || request.unit !== "mm" ? copyText.bloque : verdict(valid(request.n));
        const flow = [
            [copyText.interface, input],
            [remote ? copyText.apiRest : copyText.transport, remote ? (offline ? copyText.delaiDepasse :
                copyText.envoiDeLaMesureN + request.id) : (offline || lost ?
                copyText.reseauIndisponiblePosteAutonome : copyText.appelLocal)],
            [copyText.decisionDeLaMachine, offline && remote ? copyText.aucunCalculDistant : r.record?.result ||
                r
                .result
            ],
            [copyText.journal, r.record ? mm(r.record.n) + " mm · " + channel.book.size + (channel.book.size ===
                1 ?
                " trace" : " traces") : copyText.aucuneEcriture],
            [copyText.retourEcran, display + " · " + r.result]
        ];
        session.mountView(out, h("div", {
            "class": "flow"
        }, [flow.map(([t]) => h("div", null, [h("small", null, [t]), h("b", null, ["…"])]))]));
        for (const [i, [, txt]] of flow.entries()) {
            await new Promise(resolve => setTimeout(resolve, matchMedia("(prefers-reduced-motion: reduce)")
                .matches ? 0 : i === 1 && offline ? 550 : 145));
            if (token !== channel.run || !out.isConnected) return;
            const cell = out.querySelectorAll(".flow div")[i];
            cell.lastElementChild.textContent = txt;
            cell.classList.add("ready");
        }
        session.traceLab(request, mode, r, retry);
        const mismatch = r.record && r.record.n !== request.n;
        session.appendNote(out, note(r.signal + copyText.referenceDimensionnelle + expected + ". " + (mismatch ?
            copyText.laPremierePerteIntervientALEcriture : r.result === expected ?
            copyText.leVerdictCorrespondALaReference : r.result === copyText.bloque || r.result ===
            copyText.enAttente ? copyText.aucuneSortieAutorisee :
            copyText.attentionLaDecisionDiffereDeLaReference)));
        if (mode !== "normal" && (remote ? mode !== "stale" : mode === "stale")) {
            channel.pending = request;
            session.$("restore").hidden = false
        }
        session.$("probeBtn").disabled = false;
    }

    function run37() {
        if (session.val("patch") === null) {
            session.stage.proofHint = copyText.choisissezDAbordUneModification;
            return
        }
        session.state.proof = trial37(session.val("patch"));
        session.record(copyText.exportDeControle, [copyText.tableauDeBord, copyText.exportBrut, copyText.zeroAjoute][
                session.val("patch")
            ] +
            " · " + session.state.proof.filter(r => !r.ok).length + copyText.ecartsSurHuit);
        session.stage.proof = session.state.proof;
        session.changed('patch');
    }

    function guardian(text, success = false) {
        return h("div", {
            "class": ("opponent ") + (success ? "salute" : "resist")
        }, [session.portrait(), h("div", null, [h("small", null, [words.leGardien]), h("br"), text])]);
    }
    return {
        transmit,
        outageTest,
        channel,
        clearLab,
        lab,
        probe,
        run37,
        guardian
    };
}
