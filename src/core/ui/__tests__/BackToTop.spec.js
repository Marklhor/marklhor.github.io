import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import { mount } from "@vue/test-utils";

import BackToTop from "../components/BackToTop.vue";
import { site } from "../../domain";

/* Contrôle du scroll en jsdom. */
function setScrollY(v) {
    Object.defineProperty(window, "scrollY", { value: v, configurable: true, writable: true });
}
function setInnerHeight(v) {
    Object.defineProperty(window, "innerHeight", { value: v, configurable: true, writable: true });
}
function fireScroll() {
    window.dispatchEvent(new Event("scroll"));
}

const realMatchMedia = window.matchMedia;

describe("core/ui/components/BackToTop — repris du site B", () => {
    beforeEach(() => {
        setInnerHeight(800);
        setScrollY(0);
        vi.spyOn(window, "scrollTo").mockImplementation(() => {});
        document.body.innerHTML = '<main id="contenu" tabindex="-1"></main>';
    });

    afterEach(() => {
        vi.restoreAllMocks();
        window.matchMedia = realMatchMedia;
    });

    it("affiche le bouton en ligne et remonte au clic sans attendre un défilement", async () => {
        const wrapper = mount(BackToTop, { props: { inline: true }, attachTo: document.body });
        const button = wrapper.find("button.back-to-top-inline");
        expect(button.text()).toBe(site.backToTop.text);
        await button.trigger("click");
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
        expect(document.activeElement).toBe(document.getElementById("contenu"));
        wrapper.unmount();
    });

    it("caché en haut de page (scrollY <= innerHeight)", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(500); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(false);
        wrapper.unmount();
    });

    it("reste disponible pendant la lecture au-delà d'un écran", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(2000); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(true);
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(true);
        wrapper.unmount();
    });

    it("reste disponible dans les deux sens de défilement", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(true);
        setScrollY(2500); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(true);
        wrapper.unmount();
    });

    it("disparaît si on revient sous un écran de profondeur", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        setScrollY(2500); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(true);
        setScrollY(700); fireScroll(); await wrapper.vm.$nextTick();
        expect(wrapper.find("button.back-to-top").exists()).toBe(false);
        wrapper.unmount();
    });

    it("au clic : scrollTo({top: 0, behavior: 'smooth'}) + focus sur #contenu", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        setScrollY(2500); fireScroll(); await wrapper.vm.$nextTick();
        await wrapper.find("button.back-to-top").trigger("click");
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
        expect(document.activeElement).toBe(document.getElementById("contenu"));
        wrapper.unmount();
    });

    it("clic avec prefers-reduced-motion : behavior 'auto' (pas de smooth)", async () => {
        window.matchMedia = (q) => ({
            matches: q.includes("prefers-reduced-motion"),
            media: q, onchange: null,
            addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
        });
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        setScrollY(2500); fireScroll(); await wrapper.vm.$nextTick();
        await wrapper.find("button.back-to-top").trigger("click");
        expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });
        wrapper.unmount();
    });

    it("nomme le bouton partagé et indique sa direction", async () => {
        const wrapper = mount(BackToTop, { attachTo: document.body });
        setScrollY(3000); fireScroll(); await wrapper.vm.$nextTick();
        setScrollY(2500); fireScroll(); await wrapper.vm.$nextTick();
        const btn = wrapper.find("button.back-to-top");
        expect(btn.attributes("aria-label")).toBe(site.backToTop.label);
        expect(btn.attributes("title")).toBe(site.backToTop.label);
        expect(btn.attributes("data-direction")).toBe("up");
        expect(btn.find(".btn-more__end-bar").exists()).toBe(true);
        expect(btn.classes()).toContain("btn-more--icon");
        expect(btn.get(".btn-more__circle").attributes("aria-hidden")).toBe("true");
        wrapper.unmount();
    });
});
