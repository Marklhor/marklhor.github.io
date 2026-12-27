// Les identifiants sont stables. Leur ordre est celui des enregistrements V17.
export const Workshop = Object.freeze({
    measurement: 0,
    drawing: 1,
    planning: 2,
    orders: 3,
    supplier: 4,
    development: 5,
});
export const workshopCount = Object.keys(Workshop).length;
export const cycle = Object.freeze({ plan: 0, do: 1, check: 2, act: 3 });
export const measurement = Object.freeze({ targetMm: 20, toleranceMm: 0.2 });
export const reception = Object.freeze({ goodUnits: 60, maxCycleSeconds: 55, maxBatchSeconds: 3600 });
export const surveyPolicy = Object.freeze({
    baselineCount: 39,
    sampleSize: 50,
    targetCount: 45,
    firstReviewDay: 45,
    intervalDays: 15,
});
export const baselineDay = surveyPolicy.firstReviewDay - surveyPolicy.intervalDays;
export const reviewDay = (completed) => surveyPolicy.firstReviewDay + surveyPolicy.intervalDays * completed;
export const percentage = (count, total = surveyPolicy.sampleSize) => (100 * count) / total;
export const formLimits = Object.freeze({ draft: 180, firstName: 28 });
export const defaultDraft = "Écran noir au démarrage";
export const maximumOrders = 10;
export const modes = Object.freeze(["discover", "challenge"]);
export const modeLabels = Object.freeze(["Découverte", "Défi"]);
export const forecasts = Object.freeze([
    "Les huit essais passeront",
    "Il restera des erreurs, sans régression",
    "Un cas qui fonctionnait va échouer",
]);

export const trialControls = Object.freeze(
    [
        ["sec", "Cycle (s)", 45, 65],
        ["swap", "Changement (min)", 0, 12],
        ["scrap", "Rebuts", 0, 6],
    ].map(Object.freeze),
);
export const trialDefaults = Object.freeze({ sec: 52, swap: 8, scrap: 2 });
