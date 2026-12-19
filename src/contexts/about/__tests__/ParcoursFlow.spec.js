import { describe, it, expect } from "vitest";

import { mount } from "@vue/test-utils";

import { readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";

import path from "node:path";

import ParcoursFlow from "../ui/components/ParcoursFlow.vue";

import { chapters, timeline, mergeParcoursByDate } from "../domain/about.content";

const items = mergeParcoursByDate(chapters, timeline);

describe("contexts/about — ParcoursFlow : ligne serpentine fusionnée par date", () => {
    it("rend une ligne par item fusionné, en alternance gauche/droite", () => {
        const wrapper = mount(ParcoursFlow, { props: { items }, attachTo: document.body });
        const rows = wrapper.findAll(".flow__row");
        expect(rows).toHaveLength(items.length);
        expect(rows[0].classes()).toContain("is-left");
        expect(rows[1].classes()).toContain("is-right");
        expect(rows.filter((r) => r.classes().includes("flow__row--chapter"))).toHaveLength(chapters.length);
        expect(rows.filter((r) => r.classes().includes("flow__row--milestone"))).toHaveLength(timeline.length);
        // un path SVG + un point par ligne
        expect(wrapper.find("svg.flow__svg path.flow__path").exists()).toBe(true);
        expect(wrapper.findAll(".flow__dot")).toHaveLength(items.length);
    });

    it("les jalons affichent titre, année et lignes", () => {
        const wrapper = mount(ParcoursFlow, { props: { items }, attachTo: document.body });
        const first = wrapper.findAll(".flow__milestone")[0];
        expect(first.find(".flow__milestone-title").text()).toContain("IUT");
        expect(first.find(".flow__milestone-year").text()).toBe("1997");
        expect(first.findAll(".flow__milestone-line").length).toBeGreaterThan(0);
    });

    it("CSS : flux masqué < 1200px, grille masquée >= 1200px, serpentin animé au scroll", () => {
        const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../ui/about.css");
        const css = readFileSync(cssPath, "utf-8");
        expect(css).toMatch(/\.about__flow\s*\{\s*display:\s*none/s);
        expect(css).toMatch(/@media \(min-width: 1200px\)[\s\S]*?\.about__grid\s*\{\s*display:\s*none/s);
        expect(css).toMatch(/@media \(min-width: 1200px\)[\s\S]*?\.about__flow\s*\{\s*display:\s*block/s);
        /* la ligne se dessine au scroll via --tl-progress */
        expect(css).toMatch(/\.flow__path\s*\{[^}]*stroke-dasharray:\s*var\(--path-len[^}]*stroke-dashoffset:\s*calc\(var\(--path-len[^}]*var\(--tl-progress/s);
        /* alternance gauche/droite = serpent horizontal */
        expect(css).toMatch(/\.flow__row\.is-right\s*\{\s*flex-direction:\s*row-reverse/s);
        expect(css).toMatch(/\.flow__row\.is-reached \.flow__dot-inner/s);
    });
});
