import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { useHeaderTucking } from "../composables/useHeaderTucking";

/* Monte un composant factice avec un <header> dont on contrôle offsetHeight. */
function mountWithTucking(disabled) {
    const headerRef = ref(null);
    const Comp = defineComponent({
        setup() {
            useHeaderTucking(headerRef, disabled);
            return () => h("header", { ref: headerRef, class: "site-header" }, "header");
        },
    });
    const wrapper = mount(Comp, { attachTo: document.body });
    const el = wrapper.find("header").element;
    Object.defineProperty(el, "offsetHeight", { value: 64, configurable: true });
    return wrapper;
}

function setScrollY(y) {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true, writable: true });
}

async function fireScroll(y) {
    setScrollY(y);
    window.dispatchEvent(new Event("scroll"));
    // attendre le passage rAF (ou son fallback setTimeout 16ms) du handler
    await new Promise((r) => setTimeout(r, 60));
}

describe("core/ui/composables/useHeaderTucking (règles du site B)", () => {
    let wrapper;

    beforeEach(() => {
        setScrollY(0);
        document.documentElement.classList.remove("header-tucked");
    });

    afterEach(() => {
        if (wrapper) wrapper.unmount();
        document.documentElement.classList.remove("header-tucked");
        setScrollY(0);
    });

    it("ne replie pas tant que y <= hauteur du header", async () => {
        wrapper = mountWithTucking(ref(false));
        await fireScroll(64);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(false);
    });

    it("replie au scroll vers le bas au-delà du seuil", async () => {
        wrapper = mountWithTucking(ref(false));
        await fireScroll(300);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(true);
    });

    it("réapparaît au scroll vers le haut", async () => {
        wrapper = mountWithTucking(ref(false));
        await fireScroll(300);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(true);
        await fireScroll(200);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(false);
    });

    it("ignore les mouvements < 6px (TREMBLE)", async () => {
        wrapper = mountWithTucking(ref(false));
        await fireScroll(300);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(true);
        await fireScroll(303); // delta = 3px < 6
        expect(document.documentElement.classList.contains("header-tucked")).toBe(true);
    });

    it("ne replie jamais quand disabled (page home)", async () => {
        wrapper = mountWithTucking(ref(true));
        await fireScroll(500);
        expect(document.documentElement.classList.contains("header-tucked")).toBe(false);
    });
});
