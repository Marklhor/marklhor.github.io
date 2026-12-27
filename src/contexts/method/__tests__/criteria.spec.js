import { describe, it, expect } from "vitest";
import { viewed, createCase, DocumentId } from "../domain/mission";
import { InterventionLab } from "../domain/simulation";
import { normalizeFirstName } from "../domain/notebook";
describe("Conditions de validation", () => {
    it.each([
        [0, 9],
        [1, 6],
        [2, 3],
        [3, 2],
        [4, 3],
        [6, 7],
    ])("exige toutes les vues nécessaires au document %i", (doc, mask) => {
        const file = { ...createCase(0), doc, start: 4, testDay: 5 };
        file.masks[doc] = mask;
        expect(viewed(file)).toBe(true);
        file.masks[doc] = mask & (mask - 1);
        expect(viewed(file)).toBe(false);
    });
    it("refuse le lundi même si toutes les pièces ont été lues", () => {
        const f = createCase(0);
        f.doc = DocumentId.planning;
        f.masks[f.doc] = 3;
        f.start = 3;
        f.testDay = 5;
        expect(viewed(f)).toBe(false);
    });
    it("ne cumule pas deux fois le bénéfice de la saisie unique", () => {
        const count = (config) => InterventionLab.survey({ config }).count;
        expect(count({ refresh: true, shared: true })).toBe(43);
        expect(count({ refresh: true, shared: true, accessible: true, hint: true, confirm: true })).toBe(47);
    });
    it("valide le prénom avant export après normalisation", () => {
        expect(normalizeFirstName("E\u0301loïse")).toBe("Éloïse");
        expect(normalizeFirstName("")).toBe("");
        expect(normalizeFirstName("a".repeat(28))).toHaveLength(28);
        expect(normalizeFirstName("a".repeat(29))).toBeNull();
        expect(normalizeFirstName("🙂")).toBeNull();
    });
});
