import { mount, flushPromises } from "@vue/test-utils";
import { expect, it, vi } from "vitest";
import TechIconList from "../ui/components/TechIconList.vue";
import { motionControls, techIcons } from "../domain/home.content";

vi.mock("../../../../vendor/phimotion-course/src/index.js", () => ({
    createPhiMotion(root, options, emit) {
        let state = "playing";
        const set = value => { state = value; emit(value, false); };
        return {
            getState: () => state,
            pause: () => set("paused"),
            play: () => set("playing"),
            stop: () => set("stopped"),
            setFreePlay() {},
            destroy() {},
        };
    },
}));

it("Q06 conserve la pause de la première scène après remontage de la seconde", async () => {
    const decode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
    Object.defineProperty(HTMLImageElement.prototype, "decode", { configurable: true, value: () => Promise.resolve() });
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {} }));
    vi.stubGlobal("ResizeObserver", class {
        constructor(fn) { this.fn = fn; }
        observe() { this.fn([{ contentRect: { width: 390 } }]); }
        disconnect() {}
    });
    vi.stubGlobal("IntersectionObserver", class {
        constructor(fn) { this.fn = fn; }
        observe() { this.fn([{ isIntersecting: true }]); }
        disconnect() {}
    });
    const create = () => mount(TechIconList, { props: { icons: techIcons } });
    const selector = ".pm-controls button:not(.pm-game)";
    let first, second;
    try {
        first = create();
        second = create();
        await vi.waitFor(() => expect(first.find(selector).exists()).toBe(true));
        await first.get(selector).trigger("click");
        second.unmount();
        second = create();
        await vi.waitFor(() => expect(second.find(selector).exists()).toBe(true));
        await flushPromises();
        expect(first.get(selector).attributes("aria-label")).toBe(motionControls.play);
        expect(second.get(selector).attributes("aria-label")).toBe(motionControls.pause);
    } finally {
        first?.unmount();
        second?.unmount();
        vi.unstubAllGlobals();
        if (decode) Object.defineProperty(HTMLImageElement.prototype, "decode", decode);
        else delete HTMLImageElement.prototype.decode;
    }
});
