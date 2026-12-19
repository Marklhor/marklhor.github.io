import { describe, expect, it } from "vitest";
import {
    advanceFractalTime, fractalEndMs, fractalFrame, fractalLeadMs,
} from "../ui/composables/navigationFractalTimeline";

describe("Chronologie du fractal du sommaire", () => {
    it("attend la période puis assemble les générations dans l’ordre", () => {
        expect(fractalFrame(fractalLeadMs, 0)).toEqual({ opacity: 0, assembly: 0 });
        const early = fractalFrame(fractalLeadMs + 50, 0);
        expect(early.opacity).toBeGreaterThan(0);
        expect(early.assembly).toBeGreaterThan(0);
        expect(fractalFrame(fractalLeadMs + 50, 1).assembly).toBe(0);
        expect(fractalFrame(fractalLeadMs + 100, 1).assembly).toBeGreaterThan(0);
        expect(fractalFrame(fractalLeadMs + 100, 3).assembly).toBe(0);
        for (let index = 0; index < 7; index++) {
            expect(fractalFrame(fractalEndMs, index)).toEqual({ opacity: 1, assembly: 1 });
        }
    });

    it("reprend la même position lors des inversions rapides", () => {
        const partial = advanceFractalTime(650, 16, false);
        expect(partial).toBe(634);
        expect(fractalFrame(partial, 0).assembly).toBeLessThan(fractalFrame(650, 0).assembly);
        const resumed = advanceFractalTime(partial, 16, true);
        expect(resumed).toBe(650);
        expect(fractalFrame(resumed, 0)).toEqual(fractalFrame(650, 0));
        expect(advanceFractalTime(5, 50, false)).toBe(0);
        expect(advanceFractalTime(fractalEndMs - 5, 50, true)).toBe(fractalEndMs);
    });
});
