import { domainText as copyText } from "../../domain/messages";
import { paths, packs, LIMIT, readMeasure, verdict, round10, values, money } from "../../domain/domain";
import { valid } from "../../domain/specification";
export function createDomain(session) {
    const val = k => session.state.answers[k] ?? null;
    const has = i => (val("packs") || []).includes(i);
    const path = () => val("path");

    function estimate(reserve = false, selection = val("packs") || []) {
        const route = paths[path()];
        const pending = reserve ? [0, 1, 2, path() === 1 ? 4 : 3] : selection;
        const sum = i => (route?.[i] || 0) + coordination()[i - 2] + pending.reduce((s, n) => s + packs[n][i], 0);
        return {
            cost: sum(2),
            days: sum(3),
            fits: sum(2) <= LIMIT.money && sum(3) <= LIMIT.time
        };
    }

    function runRule(n, unit = "mm") {
        if (n === null || unit !== "mm") {
            if (val("input") === 0) return copyText.bloque;
            if (n === null || val("input") === 1) return "NOK";
        }
        const x = val("precision") === 0 ? 100 * Math.round(n / 100) : n;
        const lo = readMeasure(val("lo") || ""),
            hi = readMeasure(val("hi") || "");
        return verdict((val("left") === 0 ? lo <= x : lo < x) && (val("right") === 0 ? x <= hi : x < hi));
    }

    function stored(n) {
        return path() !== 2 && val("journal") === 0 ? n : round10(n)
    }

    function testPack() {
        const mismatches = values.filter(n => runRule(n) !== verdict(valid(n))).length;
        const lost = values.filter(n => stored(n) !== n).length;
        return [
            [!mismatches && val("display") === 1, mismatches + " verdict(s) faux. " + (val("display") === 1 ?
                copyText.lectureAuMilliemeEtMotifPresents : "24 valeurs sont arrondies à l’écran.")],
            [!lost && val("journal") === 0, lost + copyText.tracesAltereesApresRelecture],
            [runRule(null) === copyText.bloque && runRule(20000, "po") === copyText.bloque, copyText.vide + runRule(
                    null) +
                " · 20 pouces → " + runRule(20000, "po")
            ],
            [path() !== 0 || val("guard") === 0, path() !== 0 ? copyText.pasDeRegleLocaleASynchroniser : val(
                "guard") === 0 ? copyText.ancienPosteBloque : copyText.ancienneRegleEncoreUtilisee],
            [path() !== 1 || val("guard") === 0, path() !== 1 ? copyText.calculAutonomeAucunServiceRequis : val(
                "guard") === 0 ? copyText.panneDetecteeVerdictSuspendu : copyText.ancienVerdictReutilise],
            [runRule(20000) === "OK", "100 lectures identiques au centre. Les deux limites restent à vérifier."]
        ];
    }

    function indicators() {
        const a = session.state.answers;
        const people = 58 + session.state.met.size * 2 + (a.display === 1 ? 8 : 0) + (a.input === 0 ? 4 : 0) + (a
            .choice === 2 ? 7 : a.choice === 1 ? 3 : 0) + (a.stop === 1 ? 6 : 0) + (a.close === 2 ? 5 : 0);
        const trust = 80 + (a.talk === 1 ? 6 : a.talk === 0 ? -12 : a.talk === 2 ? -4 : 0) + (a.choice === 1 ? -6 : a
            .choice === 2 ? 3 : 0) + (a.fix === 0 ? 5 : 0);
        return [Math.min(100, people + (val('patch') === 1 ? 4 : 0)), Math.min(100, trust + (session.state.contract
            ?.trust || 0))];
    }
    const coordination = () => val("talk") === 2 ? [200, 0] : [0, 0];
    const requirements = () => [0, 1, 2, path() === 1 ? 4 : 3];

    function coverage(selected = val('packs') || []) {
        const covered = new Set(selected);
        if (selected.includes(6)) {
            covered.add(0);
            covered.add(1)
        }
        if (selected.includes(7)) {
            covered.add(2);
            covered.add(path() === 1 ? 4 : 3)
        }
        return covered;
    }

    function impact() {
        const e = estimate(),
            pilot = val("choice") === 2;
        const extra = pilot ? 1800 : 950,
            days = pilot ? 2 : 4;
        const amendment = session.state.contract;
        const terms = amendment ? copyText.avenantB + money(amendment.cost) + " et " + amendment.days + " j. " : " ";
        return copyText.projectionHorsBanc + (pilot ? copyText.piloteIsole : copyText.reportEtNouvelleReception) +
            " · " + money(
                extra) + " · " + days + copyText.jSupplementaires + terms + copyText.totalPrevisionnelAvecLeBanc +
            money(
                extra + e.cost + (amendment?.cost || 0)) + " sur " + (days + e.days + (amendment?.days || 0)) +
            copyText.joursLeTriEstPrisEnCharge;
    }
    return {
        val,
        has,
        path,
        estimate,
        runRule,
        stored,
        testPack,
        indicators,
        coordination,
        requirements,
        coverage,
        impact
    };
}
