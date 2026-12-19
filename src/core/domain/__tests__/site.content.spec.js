import { describe, it, expect } from "vitest";

import { site } from "../site.content";

/* Le domaine transverse doit rester 100% données, cohérent et complet :
   c'est la source unique du contenu site-wide (identité, menu, footer…). */
describe("core/domain — site.content (domaine transverse)", () => {
    it("a un titre de site non vide", () => {
        expect(site.title.length).toBeGreaterThan(3);
    });

    it("identité : nom + ligne compacte du header (role + tag) + sous-titre complet", () => {
        expect(site.identity.name).toBeTruthy();
        expect(site.identity.header.role).toBeTruthy();
        expect(site.identity.header.tag).toBeTruthy();
        expect(Array.isArray(site.identity.full)).toBe(true);
        expect(site.identity.full.length).toBeGreaterThanOrEqual(2);
        site.identity.full.forEach((line) => {
            expect(line.role || line.tag).toBeTruthy();
        });
        // le tag RQTH est présent dans le sous-titre complet
        expect(site.identity.full.some((l) => l.tag === site.identity.header.tag)).toBe(true);
    });

    it("menu : chaque entrée a un label et une cible (to interne ou href externe)", () => {
        expect(site.menu.ariaLabel).toBeTruthy();
        expect(site.menu.burger.open).not.toBe(site.menu.burger.close);
        expect(site.menu.items.length).toBeGreaterThanOrEqual(2);
        site.menu.items.forEach((item) => {
            expect(item.label).toBeTruthy();
            expect(Boolean(item.to) !== Boolean(item.href)).toBe(true); // un seul des deux
        });
        // les entrées internes pointent vers des routes déclarées par les contextes
        expect(site.menu.items.some((i) => i.to === "/")).toBe(true);
        expect(site.menu.items.some((i) => i.to === "/a-propos")).toBe(true);
        expect(site.menu.items.some((i) => i.href === "https://timmyweatherhead.github.io/site-cours/")).toBe(true);
    });

    it("propose les trois espaces GitHub dans le menu et le pied de page", () => {
        const expected = [
            "https://github.com/orgs/patrickNardiDev/repositories",
            "https://github.com/TimmyWeatherhead?tab=repositories",
            "https://github.com/Marklhor?tab=repositories",
        ];
        const footerLinks = site.footer.groups.flatMap((group) => group.links);
        for (const links of [site.menu.items, footerLinks]) {
            for (const href of expected) {
                expect(links.filter((link) => link.href === href)).toHaveLength(1);
            }
        }
    });

    it("footer, backToTop et themeToggle ont leurs libellés", () => {
        expect(site.footer.version).toBeTruthy();
        expect(site.footer.owner).toContain(site.identity.name.split(" ")[1]); // « Nardi »
        expect(site.backToTop.label).toBeTruthy();
        expect(site.themeToggle.toLight).not.toBe(site.themeToggle.toDark);
    });
});
