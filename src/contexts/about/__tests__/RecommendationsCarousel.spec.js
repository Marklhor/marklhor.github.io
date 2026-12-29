import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import RecommendationsCarousel from "../ui/components/RecommendationsCarousel.vue";
import { recommendations } from "../domain/about.content";

const wrappers = [];
function mountCarousel() {
    const wrapper = mount(RecommendationsCarousel, {
        props: { data: recommendations },
        attachTo: document.body,
    });
    wrappers.push(wrapper);
    const viewport = wrapper.find(".about__reco-viewport").element;
    Object.defineProperties(viewport, {
        scrollWidth: { configurable: true, value: 1300 },
        clientWidth: { configurable: true, value: 300 },
    });
    viewport.scrollTo = vi.fn();
    viewport.getBoundingClientRect = () => ({ left: 0 });
    wrapper.findAll(".about__reco-card").forEach((card, index) => {
        card.element.getBoundingClientRect = () => ({ left: 8 + index * 316 - viewport.scrollLeft });
    });
    return wrapper;
}

afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    vi.restoreAllMocks();
});

describe("Recommandations accessibles", () => {
    it("accorde les infobulles et les noms accessibles des quatre points", () => {
        const dots = mountCarousel().findAll(".about__reco-dot");
        const labels = [
            "Recommandation de Jean-Gilles Chomet",
            "Recommandation de Fabrice Marchesini",
            "Recommandation d’Olivier Chapeaublanc",
            "Recommandation de Davy Blavette",
        ];
        for (const attribute of ["title", "aria-label"]) {
            expect(dots.map(dot => dot.attributes(attribute))).toEqual(labels);
        }
    });

    it("présente les cartes et leurs commandes", () => {
        const wrapper = mountCarousel();
        expect(wrapper.find(".about__reco-title").text()).toBe(recommendations.title);
        expect(wrapper.findAll(".about__reco-card")).toHaveLength(recommendations.items.length);
        expect(wrapper.findAll(".about__reco-arrow")).toHaveLength(2);
        expect(wrapper.findAll(".about__reco-dot")).toHaveLength(recommendations.items.length);
        expect(wrapper.find(".about__reco-avatar").text()).toBe("JC");
    });

    it.each(recommendations.items.map((item, index) => [index, item.name]))(
        "retourne la fiche %i de %s au clic sur chaque face, sauf sur le lien",
        async index => {
            const wrapper = mountCarousel();
            const card = wrapper.findAll(".about__reco-card")[index];
            const toggle = card.get(".about__reco-toggle");
            await card.get(".about__reco-avatar").trigger("click");
            expect(toggle.attributes("aria-expanded")).toBe("true");
            await card.get(".about__reco-link").trigger("click");
            expect(toggle.attributes("aria-expanded")).toBe("true");
            await card.get("blockquote").trigger("click");
            expect(toggle.attributes("aria-expanded")).toBe("false");
        },
    );

    it("retourne une carte avec une commande indépendante du lien", async () => {
        const wrapper = mountCarousel();
        const card = wrapper.find(".about__reco-card");
        const front = card.get(".about__reco-face--front");
        const toggle = front.get("button");
        const back = card.find(".about__reco-face--back");
        const close = back.get("button");
        expect(toggle.text()).toBe(recommendations.controls.read);
        expect(close.text()).toBe(recommendations.controls.close);
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(back.attributes("aria-hidden")).toBe("true");
        toggle.element.focus();
        await toggle.trigger("click");
        await wrapper.vm.$nextTick();
        expect(document.activeElement).toBe(close.element);
        expect(front.attributes("aria-hidden")).toBe("true");
        expect(card.classes()).toContain("is-flipped");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        expect(back.attributes("aria-hidden")).toBe("false");
        expect(back.text()).toContain(recommendations.items[0].text);
        expect(back.find("a").attributes("href")).toBe(recommendations.linkedin);
        expect(back.find("a").attributes("rel")).toContain("noopener");
        expect(card.find("button a").exists()).toBe(false);
        await close.trigger("click");
        await wrapper.vm.$nextTick();
        expect(document.activeElement).toBe(toggle.element);
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("limite les flèches au carrousel et respecte les bornes", async () => {
        const wrapper = mountCarousel();
        const viewport = wrapper.find(".about__reco-viewport");
        const arrows = wrapper.findAll(".about__reco-arrow");
        expect(arrows[0].attributes("disabled")).toBeDefined();
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
        expect(viewport.element.scrollTo).not.toHaveBeenCalled();
        await viewport.trigger("keydown", { key: "ArrowRight" });
        expect(viewport.element.scrollTo).toHaveBeenCalledWith({ left: 316, behavior: "smooth" });
        await wrapper.findAll(".about__reco-dot")[3].trigger("click");
        expect(wrapper.findAll(".about__reco-dot")[3].attributes("aria-pressed")).toBe("true");
        expect(arrows[1].attributes("disabled")).toBeDefined();
        await wrapper.find(".about__reco-toggle").trigger("keydown", { key: "ArrowLeft" });
        expect(wrapper.findAll(".about__reco-dot")[3].attributes("aria-pressed")).toBe("true");
    });

    it("conserve le point choisi quand plusieurs fiches partagent la butée de droite", async () => {
        const wrapper = mountCarousel();
        const viewport = wrapper.get(".about__reco-viewport");
        Object.defineProperty(viewport.element, "clientWidth", { value: 1049 });
        const dots = wrapper.findAll(".about__reco-dot");
        const cards = wrapper.findAll(".about__reco-card");

        for (const index of [1, 2, 3]) {
            await dots[index].trigger("click");
            for (const left of [180, 250, 251]) {
                viewport.element.scrollLeft = left;
                await viewport.trigger("scroll");
            }
            await viewport.trigger("scrollend");
            expect(dots[index].attributes("aria-pressed")).toBe("true");
            expect(cards[index].classes()).toContain("is-active");

            viewport.element.scrollLeft = 0;
            await viewport.trigger("scroll");
            expect(dots[0].attributes("aria-pressed")).toBe("true");
        }
    });

    it.each(["wheel", "pointerdown"])("rend la main au défilement manuel sur %s", async event => {
        const wrapper = mountCarousel();
        const viewport = wrapper.get(".about__reco-viewport");
        const dots = wrapper.findAll(".about__reco-dot");
        await dots[3].trigger("click");
        await viewport.trigger(event);
        viewport.element.scrollLeft = 316;
        await viewport.trigger("scroll");
        expect(dots[1].attributes("aria-pressed")).toBe("true");
    });

    it("utilise un défilement immédiat quand le mouvement est réduit", async () => {
        vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true });
        const wrapper = mountCarousel();
        await wrapper.findAll(".about__reco-arrow")[1].trigger("click");
        expect(wrapper.find(".about__reco-viewport").element.scrollTo)
            .toHaveBeenCalledWith({ left: 316, behavior: "auto" });
    });

    it("préserve le défilement tactile et le retournement avec une préférence de mouvement réduit", () => {
        const css = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../ui/about.css"), "utf8");
        expect(css).toMatch(/\.about__reco-viewport\s*\{[^}]*scroll-snap-type:\s*x mandatory/s);
        expect(css).toMatch(/\.about__reco-viewport\s*\{[^}]*overflow-y:\s*hidden/s);
        expect(css).toMatch(/\.about__reco-viewport\s*\{[^}]*scrollbar-width:\s*none/s);
        expect(css).toMatch(/\.about__reco-card__inner\s*\{[^}]*min-height:\s*26rem/s);
        expect(css.match(/\.about__reco-excerpt\s*\{([^}]*)\}/s)[1]).not.toMatch(/overflow(?:-y)?:\s*auto/);
        expect(css).toMatch(/\.about__reco-card\.is-flipped \.about__reco-card__inner\s*\{\s*transform:\s*rotateY\(180deg\)/s);
        expect(css).toMatch(/prefers-reduced-motion[\s\S]*?\.about__reco-card__inner[\s\S]*?transition:\s*none/s);
    });

    it("présente le texte intégral sans zone de défilement imbriquée", () => {
        const wrapper = mountCarousel();
        const excerpt = wrapper.get(".about__reco-excerpt");
        expect(excerpt.text()).toContain(recommendations.items[0].text);
        expect(excerpt.attributes("tabindex")).toBeUndefined();
    });
});
