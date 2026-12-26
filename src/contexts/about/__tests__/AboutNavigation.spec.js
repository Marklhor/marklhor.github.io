import { afterEach, describe, expect, it, vi } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import AboutNavigation from "../ui/components/AboutNavigation.vue";
import { aboutNavigation } from "../domain/about.content";

let wrapper;
let headings = [];
async function mountNavigation(path = "/mon-parcours") {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/mon-parcours", component: { template: "<div/>" } }],
    });
    await router.push(path);
    await router.isReady();
    headings = aboutNavigation.entries.map((entry) => {
        const heading = document.createElement("h2");
        heading.id = entry.heading;
        heading.tabIndex = -1;
        heading.scrollIntoView = vi.fn();
        document.body.append(heading);
        return heading;
    });
    wrapper = mount(AboutNavigation, {
        props: { data: aboutNavigation },
        global: { plugins: [router] },
        attachTo: document.body,
    });
    await flushPromises();
    return router;
}

afterEach(() => {
    wrapper?.unmount();
    headings.forEach((heading) => heading.remove());
    headings = [];
    vi.restoreAllMocks();
});

describe("Sommaire du parcours", () => {
    it("ouvre le sommaire sur ordinateur et conserve cet état après navigation", async () => {
        vi.spyOn(window, "matchMedia").mockImplementation(query => ({
            matches: query === "(min-width: 900px)" || query === "(hover: hover)",
            addEventListener() {}, removeEventListener() {},
        }));
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        const list = wrapper.get("#about-navigation-list");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        expect(list.element.hidden).toBe(false);
        await list.findAll("a")[1].trigger("click");
        await flushPromises();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        await toggle.trigger("click");
        expect(list.element.hidden).toBe(true);
    });

    it("garde le choix de repli après un changement de largeur", async () => {
        const desktop = { matches: false, addEventListener() {}, removeEventListener() {} };
        vi.spyOn(window, "matchMedia").mockImplementation(query =>
            query === "(min-width: 900px)" ? desktop : { matches: true, addEventListener() {}, removeEventListener() {} });
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        const list = wrapper.get("#about-navigation-list");
        expect(list.element.hidden).toBe(true);
        desktop.matches = true;
        window.dispatchEvent(new Event("resize"));
        await wrapper.vm.$nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(list.element.hidden).toBe(true);
    });

    it("associe la période au bouton sans dépendre de l’ouverture du sommaire", async () => {
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        expect(toggle.attributes("aria-label")).toBe(aboutNavigation.label);
        expect(toggle.attributes("aria-describedby")).toBe("about-navigation-period");
        expect(wrapper.get("#about-navigation-period").text()).toBe(aboutNavigation.periodLabel);

        await toggle.trigger("click");
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("garde les sept cubes décoratifs dans le bouton sans ajouter de contrôle", async () => {
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        const fractal = toggle.get(".about__navigation-fractal");
        expect(fractal.attributes("aria-hidden")).toBe("true");
        expect(fractal.attributes("focusable")).toBe("false");
        expect(fractal.findAll("g > g")).toHaveLength(7);
        expect(toggle.findAll("button, a, canvas, [tabindex]")).toHaveLength(0);
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("true");
    });

    it("garde l’aperçu pendant un survol puis le masque à la sortie", async () => {
        vi.spyOn(window, "matchMedia").mockImplementation(query => ({
            matches: query === "(hover: hover)", addEventListener() {}, removeEventListener() {},
        }));
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        await toggle.trigger("pointerenter", { pointerType: "mouse" });
        expect(toggle.classes()).toContain("is-previewing");
        await toggle.trigger("pointerleave", { pointerType: "mouse" });
        expect(toggle.classes()).not.toContain("is-previewing");
    });

    it("affiche l’aperçu tactile tant que le sommaire reste ouvert", async () => {
        vi.spyOn(window, "matchMedia").mockImplementation(() => ({
            matches: false, addEventListener() {}, removeEventListener() {},
        }));
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        await toggle.trigger("click");
        expect(toggle.classes()).toContain("is-previewing");
        await toggle.trigger("click");
        expect(toggle.classes()).not.toContain("is-previewing");
    });

    it("affiche l’aperçu au focus clavier et le masque à la sortie", async () => {
        await mountNavigation();
        const toggle = wrapper.get(".about__navigation-toggle");
        const matches = toggle.element.matches.bind(toggle.element);
        vi.spyOn(toggle.element, "matches").mockImplementation(selector =>
            selector === ":focus-visible" || matches(selector));
        await toggle.trigger("focusin");
        expect(toggle.classes()).toContain("is-previewing");
        await toggle.trigger("focusout");
        expect(toggle.classes()).not.toContain("is-previewing");
    });

    it("ouvre le sommaire et rejoint le titre du chapitre choisi", async () => {
        const router = await mountNavigation();
        const toggle = wrapper.find(".about__navigation-toggle");
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        await wrapper.findAll("a")[1].trigger("click");
        await flushPromises();
        expect(router.currentRoute.value.query.section).toBe(aboutNavigation.entries[1].id);
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(headings[1]);
        expect(headings[1].scrollIntoView).toHaveBeenCalled();
    });

    it("prend en charge un lien direct et refuse les sections inconnues", async () => {
        await mountNavigation("/mon-parcours?section=" + aboutNavigation.entries[2].id);
        expect(document.activeElement).toBe(headings[2]);
        expect(headings[2].hasAttribute("data-initial-focus")).toBe(true);
        headings[2].blur();
        expect(headings[2].hasAttribute("data-initial-focus")).toBe(false);
    });

    it("ne recherche pas une cible arbitraire dans le document", async () => {
        await mountNavigation("/mon-parcours?section=contenu");
        expect(headings.every((heading) => !heading.scrollIntoView.mock.calls.length)).toBe(true);
    });

    it("rejoint le chapitre consacré au site de cours par lien direct", async () => {
        await mountNavigation("/mon-parcours?section=cours");
        const index = aboutNavigation.entries.findIndex((entry) => entry.id === "cours");
        expect(document.activeElement).toBe(headings[index]);
        expect(headings[index].scrollIntoView).toHaveBeenCalled();
    });
});
