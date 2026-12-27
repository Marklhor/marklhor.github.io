import manifest from "../../../../package.json" with { type: "json" };
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { site } from "../../domain";
import SiteFooter from "../components/SiteFooter.vue";

function mountFooter() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: { template: "<div />" } },
            { path: "/a-propos", component: { template: "<div />" } },
            { path: "/mon-parcours", component: { template: "<div />" } },
            { path: "/cv", component: { template: "<div />" } },
            { path: "/mentions-legales", component: { template: "<div />" } },
        ],
    });
    const wrapper = mount(SiteFooter, { global: { plugins: [router] } });
    return { wrapper, router };
}

describe("pied de page partagé", () => {
    it("affiche la version du projet et le nom de la publication", () => {
        const { wrapper } = mountFooter();
        expect(wrapper.get(".site-footer__meta-links").text()).toContain(`v${manifest.version} · Cube de foudre`);
        wrapper.unmount();
    });

    it("présente la signature et les groupes numérotés du domaine", () => {
        const { wrapper } = mountFooter();
        expect(wrapper.get(".site-footer__wordmark").text()).toBe(site.footer.signature);
        expect(wrapper.get("nav").attributes("aria-label")).toBe(site.footer.navigationLabel);
        expect(wrapper.get(".site-footer__index-title").text()).toContain(site.footer.indexLabel);
        expect(wrapper.findAll("h2")).toHaveLength(site.footer.groups.length);
        expect(wrapper.text()).toContain(site.footer.owner);
        const about = wrapper.findAll("a").find((link) => link.text() === "À propos");
        expect(about?.attributes("href")).toBe("/a-propos");
        expect(wrapper.get(".site-footer__legal").attributes("href")).toBe("/mentions-legales");
        expect(wrapper.findAll("a").filter(link => link.attributes("href") === "/cv")).toHaveLength(1);
        wrapper.unmount();
    });

    it("résout les liens internes et protège l’ouverture des liens externes", () => {
        const { wrapper, router } = mountFooter();
        for (const link of site.footer.groups.flatMap((group) => group.links)) {
            const anchor = wrapper.findAll("a").find((item) => item.text().includes(link.label));
            expect(anchor).toBeDefined();
            if (link.to) {
                expect(anchor.attributes("href")).toBe(router.resolve(link.to).href);
            } else {
                expect(anchor.attributes("href")).toBe(link.href);
                expect(anchor.attributes("target")).toBe("_blank");
                expect(anchor.attributes("rel")).toContain("noopener");
            }
        }
        wrapper.unmount();
    });
});
