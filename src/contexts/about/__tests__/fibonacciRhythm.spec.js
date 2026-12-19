import { describe, expect, it } from "vitest";
import { fibonacciCycleMs, fibonacciPhases } from "../domain/fibonacciRhythm";

describe("Rythme des cubes Fibonacci", () => {
    it("décompose et reconstruit les cinq cubes ensemble au début", () => {
        const phases = fibonacciPhases(fibonacciCycleMs * 0.42);
        expect(phases).toHaveLength(5);
        phases.forEach(phase => expect(phase).toBeCloseTo(0.42));
    });

    it("écarte les phases selon l'angle d'or puis les rassemble", () => {
        const separated = fibonacciPhases(fibonacciCycleMs * 2.2);
        expect(new Set(separated).size).toBe(5);
        const turn = (3 - Math.sqrt(5)) / 2;
        separated.forEach((phase, index) => {
            expect(phase).toBeCloseTo((0.2 + ((index * turn) % 1) * 0.6) % 1);
        });
        const returning = fibonacciPhases(fibonacciCycleMs * 3.5);
        expect(new Set(returning).size).toBe(5);
        fibonacciPhases(fibonacciCycleMs * 4.4).forEach(phase => expect(phase).toBeCloseTo(0.4));
        fibonacciPhases(fibonacciCycleMs * 6.4).forEach(phase => expect(phase).toBeCloseTo(0.4));
    });
});
