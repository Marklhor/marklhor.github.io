import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

/* La timeline appartient au contexte about : son CSS vit dans about.css. */
const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../ui/about.css");
const css = readFileSync(cssPath, "utf-8");

describe("contexts/about — timeline : une seule ligne orange pilotée par le scroll (JS fluide)", () => {
    it("3 colonnes par unité : rail 3em / texte 1fr / image auto", () => {
        expect(css).toMatch(/\.timeline__unit\s*\{[^}]*grid-template-columns:\s*3em minmax\(0, 1fr\) auto/s);
    });

    it("UNE seule progression orange sur .timeline::after, pilotée par --tl-progress (JS scroll)", () => {
        expect(css).toMatch(/\.timeline::before,\s*\.timeline::after\s*\{/);
        expect(css).not.toMatch(/\.timeline__rail::(before|after)/);
        expect(css).toMatch(/\.timeline::after\s*\{[^}]*transform:\s*scaleY\(var\(--tl-progress, 0\)\)/s);
        expect(css).not.toMatch(/\.timeline::after\s*\{[^}]*animation-timeline/s);
    });

    it("la ligne démarre au centre du 1er donut (top 1.2em), finit au centre du dernier (offset mesuré), centrée sur le rail", () => {
        expect(css).toMatch(/\.timeline::before,\s*\.timeline::after\s*\{[^}]*left:\s*calc\(1\.5em - 0\.1rem\)[^}]*top:\s*1\.2em[^}]*bottom:\s*var\(--timeline-end, 7\.8em\)/s);
    });

    it(".timeline a le même font-size que les unités : em coïncidents (alignement exact au démarrage)", () => {
        expect(css).toMatch(/\.timeline\s*\{[^}]*font-size:\s*20px/s);
        expect(css).toMatch(/@media \(min-width: 900px\)\s*\{\s*\.timeline\s*\{[^}]*font-size:\s*25px/s);
    });

    it("ligne SOUS les donuts (z-index 0 < 1), donut à fond opaque : jamais visible au travers", () => {
        expect(css).toMatch(/\.timeline::before,\s*\.timeline::after\s*\{[^}]*z-index:\s*0/s);
        expect(css).toMatch(/\.timeline__dot\s*\{[^}]*z-index:\s*1[^}]*background:\s*var\(--color-background\)/s);
    });

    it("donut = anneau FIN orange (0.15em), centre couleur du fond, centré rail + 1re ligne de texte (top 0.45em)", () => {
        expect(css).toMatch(/\.timeline__dot\s*\{[^}]*border:\s*0\.15em solid var\(--timeline-color\)/s);
        expect(css).toMatch(/\.timeline__dot\s*\{[^}]*left:\s*50%[^}]*top:\s*0\.45em[^}]*border-radius:\s*50%/s);
    });

    it(".is-reached allume le donut (scale 1) et le texte/image quand la ligne les atteint", () => {
        expect(css).toMatch(/\.timeline__unit\.is-reached \.timeline__dot\s*\{[^}]*scale\(1\)/s);
        expect(css).toMatch(/\.timeline__unit\.is-reached \.timeline__data\s*\{[^}]*opacity:\s*1/s);
        expect(css).toMatch(/\.timeline__unit\.is-reached \.timeline__img\s*\{[^}]*opacity:\s*1/s);
    });

    it("le donut poppe en TRANSITION (fluide dans les deux sens, même quand .is-reached disparait au scroll montant)", () => {
        expect(css).toMatch(/\.timeline__dot\s*\{[^}]*transform:\s*translateX\(-50%\) scale\(0\.5\)[^}]*transition:\s*transform[^}]*\}/s);
        expect(css).not.toMatch(/@keyframes timeline-dot-pop/);
        expect(css).not.toMatch(/animation:\s*timeline-dot-pop/);
    });

    it("reduced-motion : ligne pleine, donut plein, contenus visibles", () => {
        expect(css).toMatch(/prefers-reduced-motion[\s\S]*?\.timeline::after\s*\{[^}]*scaleY\(1\)/);
        expect(css).toMatch(/prefers-reduced-motion[\s\S]*?\.timeline__data,\s*\.timeline__img\s*\{[^}]*opacity:\s*1/s);
        expect(css).toMatch(/prefers-reduced-motion[\s\S]*?\.timeline__dot\s*\{[^}]*scale\(1\)/);
    });
});
