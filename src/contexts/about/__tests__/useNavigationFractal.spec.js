import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref } from "vue";
import { flushPromises, mount } from "@vue/test-utils";
import { useNavigationFractal } from "../ui/composables/useNavigationFractal";

vi.mock("../../../../vendor/phimotion-course/src/domain.js", () => ({
    explosion: (_index, amount) => [0, amount, 0, amount],
}));

describe("Animation du fractal du sommaire", () => {
    let wrapper, preview, callbacks, clock, id, media, changeMedia;

    function tick(milliseconds = 50) {
        clock += milliseconds;
        const pending = [...callbacks.values()];
        callbacks.clear();
        pending.forEach(callback => callback(clock));
    }

    async function mountFractal() {
        const Harness = defineComponent({
            setup() {
                const svg = ref(null);
                useNavigationFractal(svg, preview);
                return () => h("svg", { ref: svg }, Array.from({ length: 7 }, () => h("g", [h("g")])));
            },
        });
        wrapper = mount(Harness);
        await nextTick();
    }

    beforeEach(() => {
        preview = ref(false);
        callbacks = new Map();
        clock = id = 0;
        media = { matches: false, addEventListener: (_, fn) => { changeMedia = fn; }, removeEventListener: vi.fn() };
        vi.spyOn(window, "matchMedia").mockReturnValue(media);
        vi.spyOn(document, "hidden", "get").mockReturnValue(false);
        vi.spyOn(window, "requestAnimationFrame").mockImplementation(callback => {
            callbacks.set(++id, callback);
            return id;
        });
        vi.spyOn(window, "cancelAnimationFrame").mockImplementation(frame => callbacks.delete(frame));
    });

    afterEach(() => {
        wrapper?.unmount();
        wrapper = undefined;
        vi.restoreAllMocks();
    });

    it("inverse puis reprend une construction partielle sans saut", async () => {
        await mountFractal();
        preview.value = true;
        await nextTick();
        await flushPromises();
        tick(0);
        for (let i = 0; i < 13; i++) tick();
        const cube = wrapper.findAll("g > g")[0].element;
        const before = cube.style.transform;
        expect(before).toContain("scale(");
        expect(before).not.toBe("scale(0)");
        preview.value = false;
        await nextTick();
        expect(cube.style.transform).toBe(before);
        tick(16);
        expect(cube.style.transform).not.toBe(before);
        expect(cube.style.transform).not.toBe("");
        preview.value = true;
        await nextTick();
        tick(16);
        expect(cube.style.transform).toBe(before);
        for (let i = 0; i < 10; i++) tick();
        expect(cube.style.transform).toBe("");
        expect(callbacks.size).toBe(0);
    });

    it("respecte le mouvement réduit et libère la boucle au démontage", async () => {
        await mountFractal();
        preview.value = true;
        await nextTick();
        await flushPromises();
        tick(0);
        tick();
        media.matches = true;
        changeMedia();
        expect(wrapper.element.style.getPropertyValue("--fractal-opacity")).toBe("1");
        expect(callbacks.size).toBe(0);
        preview.value = false;
        await nextTick();
        expect(wrapper.element.style.getPropertyValue("--fractal-opacity")).toBe("0");
        wrapper.unmount();
        wrapper = undefined;
        expect(media.removeEventListener).toHaveBeenCalled();
    });
});
