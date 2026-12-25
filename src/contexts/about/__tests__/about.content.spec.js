import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { intro, chapters, timeline, recommendations, mergeParcoursByDate } from "../domain/about.content";

const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../public");

/* Toutes les images référencées par les données doivent exister dans public/. */
function collectImages() {
    const imgs = [...intro.imagesGrid];
    for (const c of chapters) {
        if (c.logo) imgs.push(c.logo);
        for (const b of c.blocks) if (b.type === "images") imgs.push(...b.items);
    }
    for (const t of timeline) if (t.img) imgs.push(t.img);
    return imgs;
}

describe("contexts/about — cohérence des données (domaine)", () => {
    it("toutes les images référencées existent dans public/", () => {
        for (const img of collectImages()) {
            expect(img.src.startsWith("/assets/img/"), img.src).toBe(true);
            expect(existsSync(path.join(publicDir, img.src)), img.src).toBe(true);
            if (img.lightSrc) expect(existsSync(path.join(publicDir, img.lightSrc)), img.lightSrc).toBe(true);
        }
    });

    it("tous les liens externes sont en http(s)", () => {
        const hrefs = [];
        for (const c of chapters) for (const b of c.blocks) if (b.href) hrefs.push(b.href);
        for (const t of timeline) {
            if (t.href) hrefs.push(t.href);
            if (t.rncpHref) hrefs.push(t.rncpHref);
        }
        expect(hrefs.length).toBeGreaterThan(0);
        hrefs.forEach((h) => expect(h).toMatch(/^https:\/\//));
    });

    it("chaque chapitre a un id, un titre et au moins un bloc", () => {
        for (const c of chapters) {
            expect(c.id).toBeTruthy();
            expect(c.title).toBeTruthy();
            expect(c.blocks.length).toBeGreaterThan(0);
        }
    });

    it("recommendations : titre, lien LinkedIn et une carte par recommandant (id, name, role, texte intégral)", () => {
        expect(recommendations.title).toBeTruthy();
        expect(recommendations.linkedin).toMatch(/^https:\/\/www\.linkedin\.com\//);
        expect(recommendations.items.length).toBeGreaterThanOrEqual(3);
        for (const item of recommendations.items) {
            expect(item.id).toBeTruthy();
            expect(item.name).toBeTruthy();
            expect(item.role).toBeTruthy();
            expect(item.text.length).toBeGreaterThan(40);
        }
    });

    it("mergeParcoursByDate : fusion chronologique chapitres + jalons (triés par year)", () => {
        const flow = mergeParcoursByDate(chapters, timeline);
        expect(flow).toHaveLength(chapters.length + timeline.length);
        for (let i = 1; i < flow.length; i++) {
            expect(flow[i].year).toBeGreaterThanOrEqual(flow[i - 1].year);
        }
        expect(flow.every((f) => f.kind === "chapter" || f.kind === "milestone")).toBe(true);
        expect(flow[0].data.title).toBe("IUT"); // 1997, premier
    });

    it("place la formation avant le chapitre et le jalon ARCESI", () => {
        const flow = mergeParcoursByDate(chapters, timeline);
        expect(flow.slice(-3).map((item) => [item.kind, item.data.title])).toEqual([
            ["milestone", "IA Microsoft by Simplon"],
            ["chapter", "ARCESI"],
            ["milestone", "ARCESI"],
        ]);
        expect(timeline.slice(-2).map((item) => item.title)).toEqual([
            "IA Microsoft by Simplon", "ARCESI",
        ]);
    });

    it("conserve l'ordre des jalons de même année", () => {
        const milestones = [
            { title: "Premier", year: 2024 },
            { title: "Deuxième", year: 2024 },
            { title: "Troisième", year: 2024 },
        ];
        expect(mergeParcoursByDate([], milestones).map((item) => item.data.title))
            .toEqual(milestones.map((item) => item.title));
    });

    it("la timeline a des types valides et se termine par ARCESI", () => {
        const valid = ["school", "entreprise", "rqth"];
        timeline.forEach((t) => expect(valid).toContain(t.type));
        expect(timeline[timeline.length - 1].title).toBe("ARCESI"); // 2024, dernier jalon
    });
});
