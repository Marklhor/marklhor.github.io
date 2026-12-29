// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { newsPublication } from "../../../../publication-news.js";
import { news } from "../news.content";

describe("Publication des nouveautés", () => {
    it("utilise la même horloge pour le code et le fichier public", () => {
        const plugin = newsPublication();
        const shown = plugin.config().define.__NEWS_VERSION__;
        expect(Number.isSafeInteger(shown)).toBe(true);
        const emitFile = vi.fn();
        plugin.generateBundle.call({ emitFile });
        const [file] = emitFile.mock.calls[0];
        expect(file).toMatchObject({ type: "asset", fileName: "version.json" });
        expect(JSON.parse(file.source)).toStrictEqual({
            version: shown,
            app: news.app,
            items: news.items.map(({ id, type, title, revision }) => ({ id, type, title, revision })),
        });
    });

    it("ne publie que des identifiants uniques et des destinations autorisées", () => {
        expect(new Set(news.items.map(item => item.id)).size).toBe(news.items.length);
        for (const item of news.items) {
            expect(news.types[item.type]).toHaveProperty("added");
            expect(news.types[item.type]).toHaveProperty("updated");
            expect(item.revision).toBeTruthy();
            expect(["/", "/mon-parcours"]).toContain(item.path);
        }
    });
});
