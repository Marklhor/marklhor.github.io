import { describe, expect, it } from "vitest";
import { installation, suggestedGuide } from "../installGuide";

describe("Aide à l’installation de Marklhor", () => {
    it.each([
        ["Android Mobile DuckDuckGo/5", 5, "android"],
        ["Android Chrome/130 Mobile Safari/537", 5, "android"],
        ["iPhone Safari/604", 5, "ios"],
        ["iPad DuckDuckGo/7", 5, "ios"],
        ["Macintosh Version/18 Safari/605", 5, "ios"],
        ["Macintosh Version/18 Safari/605", 0, "mac"],
        ["Macintosh Chrome/130 Safari/537", 0, "desktop"],
        ["", 0, "desktop"],
    ])("choisit un guide pour %s avec %i points de contact", (userAgent, maxTouchPoints, expected) => {
        const key = suggestedGuide({ userAgent, maxTouchPoints });
        expect(key).toBe(expected);
        expect(installation.guides[key].steps.length).toBeGreaterThan(0);
    });
});
