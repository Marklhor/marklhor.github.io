import { reception } from "./rules";
const { goodUnits, maxBatchSeconds, maxCycleSeconds } = reception;
export function batchTime(seconds, change, rejects) {
    return seconds * (goodUnits + rejects) + change;
}

export function clockLabel(t) {
    return Math.floor(t / 60) + " min " + String(t % 60).padStart(2, "0") + " s";
}

export function qualify(mode, seconds, change, rejects) {
    const missing = change === null || rejects === null;
    const duration = missing ? null : batchTime(seconds, change, rejects);
    const trace =
        "Cycle de " +
        seconds +
        " s. " +
        (missing
            ? "Le temps de changement de série manque au relevé."
            : goodUnits +
              rejects +
              " cycles × " +
              seconds +
              " s + " +
              change +
              " s de changement = " +
              clockLabel(duration) +
              ". " +
              (duration > maxBatchSeconds
                  ? "Dépassement de " + (duration - maxBatchSeconds) + " s."
                  : "Objectif horaire atteint."));

    if (mode === -1 || mode === 0) return [seconds <= maxCycleSeconds ? "Accepté" : "Écart cycle", trace];
    if (mode === 1)
        return [missing ? "À vérifier" : duration <= maxBatchSeconds ? "Accepté" : "Écart cycle", trace];
    return [
        seconds > maxCycleSeconds
            ? "Écart cycle"
            : missing
              ? "À vérifier"
              : duration > maxBatchSeconds
                ? "Écart usage"
                : "Accepté",
        trace,
    ];
}
