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
    const fade = Promise.withResolvers();
    const motion = {
        finished: fade.promise, playbackRate: 1, play: vi.fn(),
        cancel: () => fade.reject(new DOMException("Cancelled", "AbortError")),
    };
    layer.animate = vi.fn(() => motion);
    for (const part of layer.querySelectorAll("[data-start]")) {
        part.animate = () => ({ ...motion, play: vi.fn() });
    }
    return { layer, motion, fade };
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

    it("ne disperse les cubes qu’une fois pour deux navigations simultanées", async () => {
        const { layer, motion, fade } = mountTransition();
        const first = wrapper.vm.cover();
        const second = wrapper.vm.cover();
        expect(layer.animate).toHaveBeenCalledTimes(1);
        expect(layer.animate.mock.calls[0][1].duration * 2).toBe(987);
        fade.resolve();
        await Promise.all([first, second]);
        expect(motion.playbackRate).toBe(-1);
        expect(motion.play).toHaveBeenCalledTimes(1);
    });
});
