import { round10, verdict } from "./domain";
import { AGREEMENT, valid } from "./specification";
import { profiles, proposals, tariffs } from "./strategy";
import { strategyText } from "./messages";

const revisionCases = [
    ["A", 19800], ["A", 20201], ["B", 24899], ["B", 24900],
    ["B", 25100], ["B", 25101], ["A", 20000], ["?", 20000]
];
const incidentSamples = [20201, 19801, 20008];

function classify(value, limits) {
    if (!limits) return strategyText.bloque;
    return verdict(value >= limits[0] && value <= limits[1]);
}

export function inspectRevision(revision) {
    return revisionCases.map(([ref, n]) => {
        const limits = [profiles.B, profiles[ref], profiles.A][revision];
        return { ref, n, expected: classify(n, profiles[ref]), actual: classify(n, limits) };
    });
}

export function negotiate(offer, counter) {
    const proposal = proposals[offer];
    const tariff = tariffs[counter];
    if (!proposal?.cost || !tariff) return null;
    const cost = proposal.cost + tariff.extra;
    const days = proposal.days + tariff.lag;
    const late = days > AGREEMENT.days;
    const allowed = !late && cost <= AGREEMENT.cost && tariff.maintainsControls;
    return { cost, days, late, allowed, trust: proposal.trust };
}

export function incidentReadings() {
    return incidentSamples.map(raw => ({ raw, reopened: round10(raw), result: verdict(valid(raw)) }));
}
