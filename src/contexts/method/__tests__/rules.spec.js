import { describe, it, expect } from "vitest";
import { createCatalog } from "../domain/catalog";
import { qualify } from "../domain/reception";
import { stepAllowed, evaluate, canAward, hasAllBadges } from "../domain/assessment";
import {
    createCase,
    qualified,
    isReleaseApproved,
    hasValidProof,
    validateGraph,
    duties,
    expectedAction,
    evidenceFiles,
} from "../domain/mission";
import { reviewDay, percentage } from "../domain/rules";

describe("Contrats des ateliers", () => {
    const catalog = createCatalog();
    it.each([0, 1, 2, 3, 4, 5])("atelier %i · préserve les huit acquis et le défi", (index) => {
        const { labs, guides, missions, reviews } = catalog;
        const lab = labs[index],
            guide = guides[index];
        const rows = evaluate(lab, guide.best);
        expect(rows).toHaveLength(8);
        expect(rows.every((row) => row.ok)).toBe(true);
        expect(evaluate(lab, -1).some((row) => !row.ok)).toBe(true);
        const result = {
            log: [{ m: guide.best, h: lab.cause, p: 0 }],
            reason: lab.why,
            done: true,
            field: true,
            stage: 3,
            seen: 3,
            adopt: 1,
            expect: missions[index].expected.indexOf(missions[index].goal),
            message: missions[index].answer,
            approval: reviews[index][3],
            trial: guide.patch,
        };
        expect(canAward(catalog, index, result)).toBe(true);
        for (const invalid of [
            { log: [] },
            { approval: null },
            { trial: -1 },
            { message: -1 },
            { reason: -1 },
            { expect: -1 },
        ])
            expect(canAward(catalog, index, { ...result, ...invalid })).toBe(false);
    });
    it("n'autorise pas les raccourcis du cycle", () => {
        const initial = { step: 0, log: [], evidence: false };
        expect(stepAllowed(initial, 1, true)).toBe(false);
        expect(stepAllowed({ ...initial, evidence: true }, 1, false)).toBe(false);
        expect(stepAllowed({ ...initial, evidence: true }, 1, true)).toBe(true);
        expect(stepAllowed(initial, 2, true)).toBe(false);
        expect(stepAllowed({ ...initial, won: true }, 0, true)).toBe(false);
        expect(hasAllBadges([])).toBe(false);
        expect(hasAllBadges(Array(5).fill({ won: true }))).toBe(false);
        expect(hasAllBadges(Array(6).fill({ won: true }))).toBe(true);
    });
    it.each([
        ["19,8", "Accepter"],
        ["20.2", "Accepter"],
        ["20.0.5", "Refuser"],
        ["19.79", "Refuser"],
        ["20,21", "Refuser"],
    ])("cote %s", (value, expected) => {
        for (const channel of [0, 1]) expect(catalog.labs[0].run(1, value, channel)[0]).toBe(expected);
    });
    it.each([
        [55, 300, "Accepté"],
        [56, 0, "Écart cycle"],
        [50, 600, "Accepté"],
        [50, 601, "Écart usage"],
        [50, null, "À vérifier"],
    ])("réception %i s et préparation %s", (cycle, setup, expected) =>
        expect(qualify(2, cycle, setup, 0)[0]).toBe(expected),
    );
    it("sépare date de mesure, taille de population et objectif", () => {
        expect(reviewDay(0)).toBe(45);
        expect(reviewDay(1)).toBe(60);
        expect(percentage(45)).toBe(90);
        expect(percentage(9, 12)).toBe(75);
    });
    it("partage le filtre entre clients sans perdre historique ou brouillon", () => {
        for (const view of ["Web", "Mobile", "Tablette"]) {
            expect(catalog.routeFor(1, "PC-17", view).shown).toBe(false);
            const draft = catalog.replayDraft(2, view, "Panne témoin");
            expect(draft.text).toBe("Panne témoin");
            expect(draft.selected).toBeNull();
            expect(draft.list).toContain("PC-31");
        }
        expect(catalog.routeFor(1, "PC-17", "Historique").shown).toBe(true);
    });
});
describe("Réception et preuves", () => {
    it.each([0, 1])("clause %i et révocation des preuves", (path) => {
        const file = createCase(path);
        file.answers = evidenceFiles.map((x) => x[5]);
        file.answers.push(path);
        file.decision = path + 1;
        file.reason = 1 - path;
        expect(qualified(file)).toBe(false);
        file.reason = path;
        expect(qualified(file)).toBe(true);
        file.actions = duties.map((_, i) => [...expectedAction(i), 1]);
        file.release = 1;
        expect(isReleaseApproved(file)).toBe(true);
        file.actions[0][3] = 0;
        expect(hasValidProof(file, 3)).toBe(false);
        expect(hasValidProof(file, 5)).toBe(true);
        expect(isReleaseApproved(file)).toBe(false);
        file.actions[4][3] = 0;
        expect(hasValidProof(file, 5)).toBe(false);
    });
    it("refuse cycles et références inconnues avant la recette", () => {
        expect(() => validateGraph([[1], [0]])).toThrow();
        expect(() => validateGraph([[2], []])).toThrow();
        expect(() => validateGraph(duties.map((d) => d[5]))).not.toThrow();
    });
});
