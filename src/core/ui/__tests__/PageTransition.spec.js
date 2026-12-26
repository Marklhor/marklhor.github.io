import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import PageTransition from "../components/PageTransition.vue";

let wrapper;

function mountTransition(reduced = false) {
    vi.stubGlobal("matchMedia", () => ({
        matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }));
    wrapper = mount(PageTransition);
    const layer = document.querySelector(".page-transition");
    const motion = { currentTime: 0, cancel: vi.fn() };
    const markers = [];
    layer.animate = vi.fn(frames => {
        if (frames.length) return motion;
        const gate = Promise.withResolvers();
        const marker = {
            finished: gate.promise, resolve: gate.resolve,
            cancel: () => gate.reject(new DOMException("Cancelled", "AbortError")),
        };
        markers.push(marker);
        return marker;
    });
    for (const part of layer.querySelectorAll("[data-start]")) {
        part.animate = () => ({ ...motion });
    }
    return { layer, motion, markers };
}

afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
});

describe("Transition entre pages", () => {
    it("ne lance aucun mouvement lorsque les animations sont réduites", async () => {
        const { layer } = mountTransition(true);
        await wrapper.vm.cover();
        expect(layer.animate).not.toHaveBeenCalled();
    });

    it("conserve un seul fondu continu de 987 ms pendant la bascule de page", async () => {
        const { layer, motion, markers } = mountTransition();
        const first = wrapper.vm.cover();
        const second = wrapper.vm.cover();
        expect(second).toBe(first);
        expect(layer.animate.mock.calls[0][1]).toMatchObject({
            duration: 493.5, iterations: 2, direction: "alternate",
        });
        expect(markers).toHaveLength(1);
        markers[0].resolve();
        await Promise.all([first, second]);
        expect(layer.animate.mock.calls.filter(([frames]) => frames.length)).toHaveLength(1);
        expect(motion.cancel).not.toHaveBeenCalled();
    });

    it("reprend au point symétrique si la navigation interrompt la dispersion", async () => {
        const { motion, markers } = mountTransition();
        const first = wrapper.vm.cover();
        markers[0].resolve();
        await first;
        motion.currentTime = 700;
        const next = wrapper.vm.cover();
        expect(motion.currentTime).toBe(287);
        expect(markers[1].currentTime).toBe(287);
        markers[1].resolve();
        await next;
    });
});
