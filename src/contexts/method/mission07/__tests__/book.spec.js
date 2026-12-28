import { explainControl } from "../domain/notebook-explanations";
import { describe, it, expect } from "vitest";
import { CHECK_IDS } from "../domain/audit-policy";
import { EVENT } from "../domain/progress";
import { answerHistory, cleanText, supplementaryCards } from "../domain/notebook";

describe("Carnet du Gardien", () => {
    const decision = (ok, chosen) => ({ type: EVENT.DECISION,
        responses: [{ key: "period", chosen, ok, why: "Contrôler toute la période." }] });
    it("regroupe les validations répétées sans effacer la première erreur", () => {
        const game = { events: [decision(false, "Une semaine"), decision(true, "Tout"), decision(true, "Tout")] };
        const history = answerHistory(game).get("period");
        expect(history.validations).toBe(2);
        expect(history.firstError).toBe("Une semaine");
        expect(supplementaryCards(game)).toHaveLength(1);
        expect(supplementaryCards(game)[0].answer).toBe("Tout");
    });
    it("donne un intitulé et une explication à chaque contrôle, sans inventer de contrôle absent", () => {
        const responses = Object.keys(CHECK_IDS).map(key => ({ key, chosen: "Ma réponse", ok: true, why: "Une preuve." }));
        const cards = supplementaryCards({ events: [{ type: EVENT.DECISION, responses }] });
        expect(cards.map(card => card.id).sort()).toEqual(Object.values(CHECK_IDS).sort());
        for (const card of cards) {
            expect(card.title.length).toBeGreaterThan(10);
            expect(card.reason.length).toBeGreaterThan(10);
        }
        expect(supplementaryCards({ events: [] })).toEqual([]);
    });
    it("conserve les inégalités et harmonise les mesures", () => {
        expect(cleanText("19.800 < x < 20.200 mm")).toBe("19,800 < x < 20,200 mm");
        expect(cleanText("Q8.12")).toBe("Q8.12");
    });
    it("explique la décision de la pièce réellement examinée et le seuil économique", () => {
        const responses = [
            { key: "reasoning", chosen: "C16 · Acceptée", ok: true },
            { key: "breakEven", chosen: "24 %", ok: true }
        ];
        const game = { caseIndex: 0, events: [{ type: EVENT.DECISION, responses }],
            experiments: [{ direction: "forward", prediction: "C15", accepted: ["C15","C16"], result: [["C16",20200]] }] };
        const cards = supplementaryCards(game);
        expect(cards.find(c => c.key === "reasoning").reason).toContain("20,200");
        expect(cards.find(c => c.key === "breakEven").reason).toContain("600 ÷ 2500");
    });
    it("explique les conséquences d’un écart sans confondre mesure et verdict", () => {
        const explain = (raw, file) => explainControl({ batch: [], recheck: { rows: [{ id: "D3", raw, file }] } }, "returnChanges");
        expect(explain(19799, 19800)).toContain("acceptée à tort");
        expect(explain(19800, 19799)).toContain("refusée à tort");
        expect(explain(19999, 20000)).toContain("verdict reste le même");
        expect(explain(19999, 19999)).toContain("fidèle");
    });
});
