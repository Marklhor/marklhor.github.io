import { afterEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import AboutPage from "../ui/views/AboutPage.vue";
import { chapters, contact, timeline } from "../domain/about.content";
import ParcoursFlow from "../ui/components/ParcoursFlow.vue";
import { mergeParcoursByDate } from "../domain/about.content";

let wrapper;
afterEach(() => {
    wrapper?.unmount();
    wrapper = null;
    vi.restoreAllMocks();
});

describe("Présentation responsive du parcours", () => {
    it("monte un seul format et le remplace au seuil de 1 200 px", async () => {
        let change;
        const remove = vi.fn();
        vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
            matches: false,
            media: query,
            addEventListener: (_, listener) => { if (query.includes("1200px")) change = listener; },
            removeEventListener: remove,
        }));
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [{ path: "/mon-parcours", component: { template: "<div/>" } }],
        });
        await router.push("/mon-parcours");
        wrapper = mount(AboutPage, { global: { plugins: [router] } });
        expect(wrapper.find(".about__grid").exists()).toBe(true);
        expect(wrapper.find(".about__flow").exists()).toBe(false);
        expect(wrapper.findAll(".about__chapter")).toHaveLength(chapters.length);
        expect(wrapper.findAll(".about__contact")).toHaveLength(1);
        expect(wrapper.get(".about__contact a").attributes("href")).toBe(contact.href);
        change({ matches: true });
        await nextTick();
        expect(wrapper.find(".about__grid").exists()).toBe(false);
        expect(wrapper.find(".about__flow").exists()).toBe(true);
        expect(wrapper.findAll(".about__chapter")).toHaveLength(chapters.length);
        expect(wrapper.findAll(".about__contact")).toHaveLength(1);
        expect(wrapper.get(".about__contact--flow a").attributes("href")).toBe(contact.href);
        expect(wrapper.get(".about__flow").element.nextElementSibling.classList.contains("about__contact--flow")).toBe(true);
        change({ matches: false });
        await nextTick();
        expect(wrapper.find(".about__grid").exists()).toBe(true);
        expect(wrapper.find(".about__flow").exists()).toBe(false);
        expect(wrapper.findAll(".about__contact")).toHaveLength(1);
    });

    it("conserve le lien RNCP dans le parcours serpentin", () => {
        wrapper = mount(ParcoursFlow, { props: { items: mergeParcoursByDate(chapters, timeline) } });
        const item = timeline.find((entry) => entry.rncpHref);
        const link = wrapper.find('a[href="' + item.rncpHref + '"]');
        expect(link.exists()).toBe(true);
        expect(link.text()).toContain("RNCP");
    });
});
