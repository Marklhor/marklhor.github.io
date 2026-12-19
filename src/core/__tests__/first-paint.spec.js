import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { useTheme } from "../ui/composables/useTheme";

const html = readFileSync("index.html", "utf8");
const tokens = readFileSync("src/core/styles/00-tokens.css", "utf8");
const init = readFileSync("public/theme-init.js", "utf8");
const critical = readFileSync("public/theme-critical.css", "utf8");

describe("W02–W04 · premier affichage", () => {
    it("définit le fond de secours avant le script externe et les modules", () => {
        const style = html.indexOf('<link rel="stylesheet" href="/theme-critical.css">');
        const script = html.indexOf('<script src="/theme-init.js">');
        const app = html.indexOf('<script type="module"');
        expect(html).toContain('data-theme="dark"');
        expect(style).toBeGreaterThan(-1);
        expect(script).toBeGreaterThan(style);
        expect(app).toBeGreaterThan(script);
        for (const color of ["#14161a", "#faf6ec"]) {
            expect(tokens).toContain(color);
            expect(critical).toContain(color);
        }
        expect(critical).toContain("color-scheme");
        expect(critical).toContain("background-color");
        expect(critical).not.toContain("transition:");
    });

    it.each([
        ["light", false, "light", "#faf6ec"],
        ["dark", true, "dark", "#14161a"],
        [null, true, "light", "#faf6ec"],
        ["invalid", true, "dark", "#14161a"],
        [null, false, "dark", "#14161a"],
    ])("choix %s, préférence claire %s", (choice, light, expected, color) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        runInNewContext(init, {
            document: doc,
            localStorage: { getItem: () => choice },
            window: { matchMedia: () => ({ matches: light }) },
        });
        expect(doc.documentElement.dataset.theme).toBe(expected);
        expect(doc.querySelector('meta[name="theme-color"]').content).toBe(color);
    });

    it("synchronise la barre du navigateur lors des deux bascules", () => {
        const tag = document.createElement("meta");
        tag.name = "theme-color";
        document.head.append(tag);
        const { theme, toggleTheme } = useTheme();
        const original = theme.value;
        try {
            toggleTheme();
            expect(tag.content).toBe(original === "dark" ? "#faf6ec" : "#14161a");
            toggleTheme();
            expect(tag.content).toBe(original === "dark" ? "#14161a" : "#faf6ec");
        } finally {
            tag.remove();
            localStorage.clear();
        }
    });
});
