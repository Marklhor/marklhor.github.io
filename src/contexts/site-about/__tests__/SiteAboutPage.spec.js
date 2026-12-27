import { mount, RouterLinkStub } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { MarklhorActionButton } from "../../../core/ui";
import { siteAbout } from "../domain/about.content.js";
import SiteAboutPage from "../ui/views/SiteAboutPage.vue";

function renderPage() {
    return mount(SiteAboutPage, { global: { stubs: { RouterLink: RouterLinkStub } } });
}

describe("À propos", () => {
    it("présente les quatre axes puis l’origine de la signature Marklhor", () => {
        const page = renderPage();
        const sections = page.findAll("section");
        expect(sections).toHaveLength(5);
        expect(sections.map(section => section.get("h2").text())).toEqual([
            ...siteAbout.principles.map(item => item.title),
            siteAbout.signatureInfo.title,
        ]);
        for (const section of sections) {
            expect(section.attributes("aria-labelledby")).toBe(section.get("h2").attributes("id"));
        }
        expect(sections.at(-1).text()).toContain(siteAbout.signatureInfo.text);
    });

    it("utilise les actions partagées avec leur destination et leur infobulle", () => {
        const buttons = renderPage().findAllComponents(MarklhorActionButton);
        expect(buttons.map(button => button.props("to") ?? button.props("href"))).toEqual([
            "/ma-methode", "/mon-parcours", "/github", "https://timmyweatherhead.github.io/site-cours/",
        ]);
        buttons.forEach(button => expect(button.attributes("title")).toBe(button.text()));
    });
});
