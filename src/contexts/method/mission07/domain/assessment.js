export const RISK_SCALE = Object.freeze({
    min: 1,
    max: 5
});
export const inScale = n => Number.isInteger(n) && n >= RISK_SCALE.min && n <= RISK_SCALE.max;
export function riskScore(notes) {
    if (notes.length !== 3 || !notes.every(inScale)) throw new RangeError("Notes AMDEC hors barème");
    return notes.reduce((score, n) => score * n, 1);
}
export const tiedRisks = [
    ["Une pièce défectueuse part chez le client", 5, 2, 2],
    ["Une étiquette mal imprimée doit être refaite sur place", 2, 5, 2]
];
export const returnPhase = event => !event.identified ? 0 : !event.success ? 1 : 2;
