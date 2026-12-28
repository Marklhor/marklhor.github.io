import { describe, it, expect } from "vitest";
import { inspectRevision, negotiate, incidentReadings } from "../domain/workshopChecks";

describe("Réception et reprise des essais", () => {
    it("vérifie A, B et le blocage des références inconnues", () => {
        const rows = inspectRevision(1);
        expect(rows).toHaveLength(8);
        expect(rows.every(row => row.actual === row.expected)).toBe(true);
        expect(rows.at(-1).actual).toBe("Bloqué");
        expect(inspectRevision(0).some(row => row.ref === "A" && row.actual !== row.expected)).toBe(true);
    });
    it("respecte le budget, le délai et le maintien des contrôles de A", () => {
        expect(negotiate(0, 0)).toMatchObject({ allowed: true, cost: 1400, days: 3 });
        expect(negotiate(0, 1).allowed).toBe(false);
        expect(negotiate(1, 1).allowed).toBe(true);
        expect(negotiate(1, 2).allowed).toBe(false);
        expect(negotiate(2, 0)).toBeNull();
    });
    it("juge la valeur brute même quand la relecture arrondie semble conforme", () => {
        expect(incidentReadings()[0]).toMatchObject({ raw: 20201, reopened: 20200, result: "NOK" });
    });
});
