// One cycle contains a departure and a bottom-to-top reconstruction.
export const fibonacciCycleMs = 4400;
const goldenTurn = (3 - Math.sqrt(5)) / 2;

function smoothStep(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
}

export function fibonacciPhases(elapsedMs, count = 5) {
    const cycles = Math.max(0, elapsedMs) / fibonacciCycleMs;
    const section = cycles % 6;
    const spread = section < 1 ? 0
        : section < 2 ? smoothStep(section - 1)
        : section < 3 ? 1
        : section < 4 ? 1 - smoothStep(section - 3)
        : 0;
    const phase = cycles % 1;
    return Array.from({ length: count }, (_, index) =>
        (phase + spread * ((index * goldenTurn) % 1) * 0.6) % 1
    );
}
