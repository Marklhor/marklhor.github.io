import { describe, it, expect } from "vitest";

import { readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";

import path from "node:path";

/* Le parcours (cartes) appartient au contexte about : son CSS vit dans about.css. */
const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../ui/about.css");

const css = readFileSync(cssPath, "utf-8");

describe("contexts/about — parcours : encadrés (cartes) révélés au scroll", () => {

    it(".about__story = pile verticale de cartes (flex column avec gap)", () => {
        expect(css).toMatch(/\.about__story\s*\{[^}]*display:\s*flex[^}]*flex-direction:\s*column[^}]*gap:\s*2\.5rem/s);
    });

    it("chaque chapitre est un encadré : bordure + rayon + surface translucide + ombre", () => {
        expect(css).toMatch(/\.about__chapter\s*\{[^}]*border:\s*1px solid var\(--color-border\)[^}]*border-radius:\s*1rem/s);
        expect(css).toMatch(/\.about__chapter\s*\{[^}]*color-mix\(in srgb, var\(--color-surface\)/s);
        expect(css).toMatch(/\.about__chapter\s*\{[^}]*box-shadow:/s);
    });

    it("liseré vertical dégradé accent sur le côté gauche de la carte", () => {
        expect(css).toMatch(/\.about__chapter::before\s*\{[^}]*left:\s*0[^}]*width:\s*3px[^}]*linear-gradient\(var\(--color-accent\), var\(--color-accent-2\)\)/s);
    });

    it("en-tête de carte : logo + titre en ligne, filet de séparation", () => {
        expect(css).toMatch(/\.about__chapter-head\s*\{[^}]*display:\s*flex[^}]*align-items:\s*center[^}]*border-bottom:\s*1px solid var\(--color-border\)/s);
    });

    it("révélation fluide dans les deux sens : transition sur .reveal de base (glisse vers le haut)", () => {
        const sharedCss = readFileSync(
            path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../core/styles/04-components.css"),
            "utf-8"
        );
        /* état caché = décalé vers le bas, transition posée sur la classe de base
           -> .is-visible joue à l'aller (glisse vers le haut) comme au retour */
        expect(sharedCss).toMatch(/html\.js \.reveal\s*\{[^}]*transform:\s*translateY\(40px\) scale\(0\.98\)[^}]*filter:\s*blur\(12px\)[^}]*transition:[^}]*transform\s*0\.85s/s);
        expect(sharedCss).toMatch(/html\.js \.reveal\.is-visible\s*\{[^}]*transform:\s*none/s);
    });

    it("texte de début de page : fondu et déplacement court", () => {
        expect(css).toMatch(/html\.js \.about__lead > \*\s*\{[^}]*opacity:\s*0[^}]*transform:\s*translateY\(14px\)[^}]*transition:[^}]*transform/s);
        expect(css).toMatch(/html\.js \.about__lead > \*\.is-visible\s*\{[^}]*opacity:\s*1/s);
        expect(css).toMatch(/\.about__lead > :nth-child\(3\)\s*\{\s*--reveal-delay:\s*60ms/s);
        expect(css).toMatch(/\.about__lead > :nth-child\(n \+ 5\)\s*\{\s*--reveal-delay:\s*120ms/s);
    });

    it("révélations sans flou ni découpage animé", () => {
        const lead = css.match(/html\.js \.about__lead > \*\s*\{([^}]*)\}/s)[1];
        const chapter = css.match(/html\.js \.about__chapter \.about__chapter-head,[\s\S]*?\{([^}]*)\}/s)[1];
        for (const rule of [lead, chapter]) {
            expect(rule).not.toMatch(/filter|clip-path/);
            expect(rule).toMatch(/opacity/);
            expect(rule).toMatch(/transform/);
        }
        expect(css).toMatch(/html\.js \.about \.reveal\.is-visible[^}]*filter:\s*none/s);
    });

    it("cascade interne à chaque carte : head + enfants du body, déclenchés par .is-visible sur la carte", () => {
        expect(css).toMatch(/html\.js \.about__chapter \.about__chapter-head,\s*\s*html\.js \.about__chapter \.about__chapter-body > \*\s*\{[^}]*opacity:\s*0/s);
        expect(css).toMatch(/html\.js \.about__chapter\.is-visible \.about__chapter-body > \*\s*\{[^}]*opacity:\s*1/s);
        expect(css).toMatch(/\.about__chapter-body > :nth-child\(3\)\s*\{\s*--reveal-delay:\s*60ms/s);
    });

    it("reduced-motion : lead et contenu des cartes visibles sans animation", () => {
        expect(css).toMatch(/prefers-reduced-motion[\s\S]*?html\.js \.about__lead > \*,[\s\S]*?opacity:\s*1[\s\S]*?transition:\s*none/s);
    });

    it("apparition au scroll en cascade : --reveal-delay croissant selon nth-child", () => {
        expect(css).toMatch(/\.about__story \.about__chapter:nth-child\(3\)\s*\{\s*--reveal-delay:\s*35ms/s);
        expect(css).toMatch(/html\.js \.about__chapter\.reveal\s*\{[^}]*transition:[^}]*var\(--reveal-delay, 0ms\)/s);
    });
});
