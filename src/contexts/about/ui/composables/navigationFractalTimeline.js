export const fractalLeadMs = 500;
export const fractalDurationMs = 360;
const generationDelayMs = 65;
const lastGenerationDelay = 2 * generationDelayMs;
export const fractalEndMs = fractalLeadMs + lastGenerationDelay + fractalDurationMs;

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);

export function advanceFractalTime(current, elapsed, visible) {
    const delta = Math.max(0, elapsed) * (visible ? 1 : -1);
    return Math.max(0, Math.min(fractalEndMs, current + delta));
}

export function fractalFrame(time, index) {
    const delay = Math.floor(Math.log2(index + 1)) * generationDelayMs;
    return {
        opacity: smooth(clamp((time - fractalLeadMs) / 160)),
        assembly: smooth(clamp((time - fractalLeadMs - delay) / fractalDurationMs)),
    };
}
