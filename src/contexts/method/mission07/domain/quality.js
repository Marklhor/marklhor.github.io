import {
    parseIds
} from "./inquiry";
export const MONITORING = Object.freeze({
    period: "full",
    metric: "raw",
    threshold: "none"
});
export const RELEASE_MODES = Object.freeze(["rounded", "import", "exact"]);
export const REPEATED_INPUTS = Object.freeze([19801, 20201]);
export const IMPORTED_INPUTS = Object.freeze([19799, 20012]);
export const HUNDREDTH_IN_MICRONS = 10;
export function exportReading(index, raw, source) {
    const mode = RELEASE_MODES[index];
    if (!mode) throw new RangeError("Version inconnue");
    if (mode === "exact" || (mode === "import" && source !== "import")) return raw;
    return Math.round(raw / HUNDREDTH_IN_MICRONS) * HUNDREDTH_IN_MICRONS;
}
export function compareVersion(index, reference) {
    const inputs = [
        ...reference.map(raw => ({
            raw,
            kind: "reference"
        })),
        ...REPEATED_INPUTS.map(raw => ({
            raw,
            kind: "repeat"
        })),
        ...IMPORTED_INPUTS.map(raw => ({
            raw,
            kind: "new"
        }))
    ];
    return inputs.map(({
        raw,
        kind
    }, i) => {
        const source = kind === "new" ? "import" : "instrument";
        const id = kind === "reference" ? "R" + (i + 1) : "D" + (i - reference.length + 1);
        return {
            id,
            raw,
            kind,
            source,
            file: exportReading(index, raw, source)
        };
    });
}
export function hasReferenceLoss(rows) {
    return rows.some(r => r.kind === "reference" && r.raw !== r.file);
}
export function validPrediction(text, count, rows) {
    const ids = parseIds(text);
    const known = new Set(rows.map(([id]) => id));
    return ids.length === count && new Set(ids).size === count && ids.every(id => known.has(id));
}
export const followUp = Object.freeze([19800, 19801, 19999, 20000, 20008, 20199, 20200, 20201]);
export const campaignSpec = new Map(compareVersion(RELEASE_MODES.indexOf("exact"), followUp).map(row => [row.id,
    row]));
export function completeCampaign(rows) {
    if (!Array.isArray(rows) || rows.length !== campaignSpec.size) return false;
    const seen = new Set();
    return Array.from(rows).every(row => {
        const spec = campaignSpec.get(row?.id);
        if (!spec || seen.has(row.id)) return false;
        seen.add(row.id);
        return row.kind === spec.kind && row.source === spec.source && row.raw === spec.raw &&
            Number.isSafeInteger(row.file) && row.file > 0;
    });
}
export function pairedReadings(index) {
    return IMPORTED_INPUTS.map(raw => ({
        raw,
        instrument: exportReading(index, raw, "instrument"),
        imported: exportReading(index, raw, "import")
    }));
}
export function completePairs(proof) {
    if (!Array.isArray(proof) || proof.length !== IMPORTED_INPUTS.length) return false;
    const missing = new Set(IMPORTED_INPUTS);
    for (const row of proof) {
        if (!row || !missing.delete(row.raw)) return false;
        if (![row.instrument, row.imported].every(v => Number.isSafeInteger(v) && v > 0)) return false;
    }
    return missing.size === 0;
}
export function consistentProof(batch, proof) {
    if (!completeCampaign(batch) || !completePairs(proof)) return false;
    return proof.every(pair => batch.some(row => row.kind === "new" && row.raw === pair.raw && row.file === pair
        .imported));
}
export function interpretRoutes(proof) {
    if (!completePairs(proof)) return "incomplete";
    const device = proof.some(r => r.raw !== r.instrument);
    const file = proof.some(r => r.raw !== r.imported);
    if (device) return file ? "both" : "instrument";
    return file ? "import" : "neither";
}
