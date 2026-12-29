import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import phiMotion from "../../../../vendor/phimotion-course/manifest.json";
import { legal } from "../domain/legal.content.js";
import LegalPage from "../ui/views/LegalPage.vue";

describe("Mentions légales", () => {
    it("explique la mémoire des publications dans la rubrique de confidentialité", () => {
        const page = mount(LegalPage);
        expect(page.get('[aria-labelledby="legal-privacy"]').text()).toContain(legal.privacyNews);
        page.unmount();
    });

    it("associe chaque police hébergée à son crédit et à sa licence locale", () => {
        const page = mount(LegalPage);
        const entries = page.findAll('[aria-labelledby="legal-fonts"] li');
        expect(entries).toHaveLength(4);
        for (const [i, entry] of entries.entries()) {
            const font = legal.fonts[i];
            expect(entry.text()).toContain(font.credit);
            expect(entry.get("a").text()).toContain(font.name);
            expect(entry.get("a").text()).toContain(font.license);
            expect(entry.get("a").attributes("href")).toBe(font.url);
        }
        page.unmount();
    });

    it("affiche la version de PhiMotion embarquée et le lien vers ses sources", () => {
        const page = mount(LegalPage);
        const rights = page.get('[aria-labelledby="legal-rights"]');

        expect(rights.text()).toContain(legal.motionVersionLabel);
        expect(rights.text()).toContain(`v${phiMotion.version}`);
        expect(rights.text()).toContain(phiMotion.commit.slice(0, 7));
        expect(legal.sourceUrl).toBe("/phimotion/course/");
        expect(rights.get("a").attributes("href")).toBe(legal.sourceUrl);
        page.unmount();
    });
});
