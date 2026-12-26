import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import CvPage from "../ui/views/CvPage.vue";
import { cv } from "../domain/cv.content.js";
import { routes } from "../index.js";
import { site } from "../../../core/domain/site.content.js";

describe("CV public", () => {
    it("déclare une route autonome et chargeable à la demande", () => {
        expect(routes).toHaveLength(1);
        expect(routes[0]).toMatchObject({ path: "/cv", name: "cv", meta: { title: "CV professionnel" } });
        expect(typeof routes[0].component).toBe("function");
        expect(site.menu.items.some(link => link.to === "/cv")).toBe(true);
        expect(site.footer.groups.flatMap(group => group.links).some(link => link.to === "/cv")).toBe(true);
    });

    it("présente les rubriques, expériences et le téléchargement sans courriel", () => {
        const page = mount(CvPage, { global: { stubs: { RouterLink: true } } });
        expect(page.get("h1").text()).toBe("CV professionnel");
        expect(page.text()).not.toContain("Patrick Nardi");
        expect(page.findAll("section")).toHaveLength(4);
        expect(page.findAll(".cv-page__job")).toHaveLength(5);
        expect(page.findAll(".cv-page__education article")).toHaveLength(3);
        const download = page.get("a[download]");
        expect(download.classes()).toContain("btn-more");
        expect(download.attributes("data-direction")).toBe("down");
        expect(download.attributes("href")).toBe(cv.pdf);
        expect(download.attributes("download")).toBe("Patrick-Nardi-CV.pdf");
        expect(page.html()).not.toMatch(/mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
        expect(JSON.stringify(cv)).not.toMatch(/mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
        page.unmount();
    });
});
