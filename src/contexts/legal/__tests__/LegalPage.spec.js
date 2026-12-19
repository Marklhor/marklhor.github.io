import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import phiMotion from "../../../../vendor/phimotion-course/manifest.json";
import { legal } from "../domain/legal.content.js";
import LegalPage from "../ui/views/LegalPage.vue";

describe("Mentions légales", () => {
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
