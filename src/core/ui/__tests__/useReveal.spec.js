import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import { mount } from "@vue/test-utils";

import { defineComponent, h } from "vue";

import { useReveal } from "../composables/useReveal";

/* Faux IntersectionObserver : capture le callback et les éléments observés. */
let ioCallback = null;
let observed = [];

class FakeIO {
    constructor(cb) {
        ioCallback = cb;
    }
    observe(el) {
        observed.push(el);
    }
    unobserve() {}
    disconnect() {
        observed = [];
    }
}

function fire(entries) {
    /* ne PAS instancier FakeIO ici : le constructeur écraserait ioCallback */
    ioCallback(entries, {});
}

const Host = defineComponent({
    setup() {
        useReveal(".reveal");
        return () =>
            h("div", [
                h("section", { class: "reveal" }, "carte 1"),
                h("section", { class: "reveal" }, "carte 2"),
            ]);
    },
});

describe("core/ui/composables/useReveal — révélation fluide dans les deux sens", () => {
    beforeEach(() => {
        observed = [];
        ioCallback = null;
        vi.stubGlobal("IntersectionObserver", FakeIO);
        document.body.innerHTML = "";
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("observe tous les .reveal et ajoute .is-visible à l'intersection", () => {
        const wrapper = mount(Host, { attachTo: document.body });
        expect(observed.length).toBe(2);

        fire([{ target: observed[0], isIntersecting: true }]);
        expect(observed[0].classList.contains("is-visible")).toBe(true);
        expect(observed[1].classList.contains("is-visible")).toBe(false);
        wrapper.unmount();
    });

    it("RETIR .is-visible quand l'élément sort du viewport (scroll montant) : transition inverse fluide", () => {
        const wrapper = mount(Host, { attachTo: document.body });

        fire([{ target: observed[0], isIntersecting: true }]);
        expect(observed[0].classList.contains("is-visible")).toBe(true);

        fire([{ target: observed[0], isIntersecting: false }]);
        expect(observed[0].classList.contains("is-visible")).toBe(false);
        wrapper.unmount();
    });

    it("sans IntersectionObserver, tous les blocs restent visibles", () => {
        vi.stubGlobal("IntersectionObserver", undefined);
        delete window.IntersectionObserver;
        const wrapper = mount(Host, { attachTo: document.body });
        const els = document.querySelectorAll(".reveal");
        els.forEach((el) => expect(el.classList.contains("is-visible")).toBe(true));
        wrapper.unmount();
    });
});
