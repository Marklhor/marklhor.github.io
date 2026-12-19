import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import FibonacciMark from "../ui/components/FibonacciMark.vue";
import { fibonacciIdentity } from "../domain/about.content";
import { createPhiMotion } from "../../../../vendor/phimotion-course/src/index.js";
import { createFibonacciRhythm } from "../ui/composables/createFibonacciRhythm.js";

vi.mock("../../../../vendor/phimotion-course/src/index.js", () => ({ createPhiMotion: vi.fn() }));
vi.mock("../ui/composables/createFibonacciRhythm.js", () => ({ createFibonacciRhythm: vi.fn() }));

describe("Fibonacci · instance indépendante", () => {
    let wrapper, motion, media, change, observe, decode;
    const mountScene = () => {
        wrapper = mount(FibonacciMark, { props: { data: fibonacciIdentity } });
        observe([{ isIntersecting: true }]);
        return wrapper;
    };
    beforeEach(() => {
        sessionStorage.clear();
        media = { matches: false, addEventListener: (_, fn) => { change = fn; }, removeEventListener: vi.fn() };
        vi.stubGlobal("matchMedia", () => media);
        vi.stubGlobal("ResizeObserver", class {});
        vi.stubGlobal("IntersectionObserver", class {
            constructor(fn) { observe = fn; }
            observe() {}
            disconnect() {}
        });
        decode = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "decode");
        Object.defineProperty(HTMLImageElement.prototype, "decode", { configurable: true, value: vi.fn().mockResolvedValue() });
        let state = "playing";
        motion = {
            pause: vi.fn(() => { state = "paused"; }),
            play: vi.fn(() => { state = "playing"; }),
            getState: () => state,
            setInteractive: vi.fn(), setFreePlay: vi.fn(), destroy: vi.fn(),
        };
        createPhiMotion.mockReset().mockReturnValue(motion);
        createFibonacciRhythm.mockReset().mockReturnValue(motion);
    });
    afterEach(() => {
        wrapper?.unmount();
        sessionStorage.clear();
        if (decode) Object.defineProperty(HTMLImageElement.prototype, "decode", decode);
        else delete HTMLImageElement.prototype.decode;
        vi.unstubAllGlobals();
    });

    it("garde les cinq tuiles dans leur ordre avant toute activation", () => {
        mountScene();
        expect(wrapper.get(".about__fibonacci-label").text()).toBe(fibonacciIdentity.label);
        expect(wrapper.get(".about__fibonacci-scene").attributes("aria-hidden")).toBe("true");
        const images = wrapper.findAll("img");
        expect(images.map(image => image.attributes("src"))).toEqual(fibonacciIdentity.tiles);
        images.forEach(image => {
            expect(image.attributes("alt")).toBe("");
            expect(image.attributes("width")).toBe("44");
            expect(image.attributes("height")).toBe("44");
        });
        expect(wrapper.findAll("button")).toHaveLength(2);
        expect(createPhiMotion).not.toHaveBeenCalled();
        expect(createFibonacciRhythm).not.toHaveBeenCalled();
    });

    it("charge à la demande, conserve la pause et détruit l’instance", async () => {
        mountScene();
        await wrapper.get(".fib-play").trigger("click");
        await flushPromises();
        expect(createFibonacciRhythm.mock.calls[0][1]).toMatchObject({
            orderedCycle: true, interactive: false,
            fragmentPalette: ["#FA8A3C", "#C75B25", "#60BDF0", "#267AA8"],
            durationMs: 3300, spread: 1.35, streamSpread: 0.32,
            targetX: 0.89, targetY: 0.07,
        });
        await wrapper.get(".fib-play").trigger("click");
        expect(motion.pause).toHaveBeenCalledOnce();
        wrapper.unmount();
        expect(motion.destroy).toHaveBeenCalledOnce();
        mountScene();
        await flushPromises();
        expect(createFibonacciRhythm).toHaveBeenCalledOnce();
        expect(createPhiMotion).not.toHaveBeenCalled();
    });

    it("permet le jeu libre sans lancer la lecture", async () => {
        mountScene();
        await wrapper.get(".fib-game").trigger("click");
        await flushPromises();
        expect(motion.setInteractive).toHaveBeenCalledWith(true);
        expect(motion.pause).toHaveBeenCalledOnce();
        await wrapper.get(".fib-game").trigger("click");
        expect(motion.destroy).toHaveBeenCalledOnce();
        expect(createFibonacciRhythm).not.toHaveBeenCalled();
    });

    it("libère le rendu précédent avant de revenir à la lecture synchronisée", async () => {
        mountScene();
        await wrapper.get(".fib-play").trigger("click");
        await flushPromises();
        await wrapper.get(".fib-game").trigger("click");
        await flushPromises();
        expect(motion.destroy).toHaveBeenCalledOnce();
        expect(createPhiMotion).toHaveBeenCalledOnce();
        await wrapper.get(".fib-game").trigger("click");
        await flushPromises();
        expect(motion.destroy).toHaveBeenCalledTimes(2);
        expect(createFibonacciRhythm).toHaveBeenCalledTimes(2);
    });

    it("réduit le mouvement puis restaure le choix de lecture", async () => {
        mountScene();
        await wrapper.get(".fib-play").trigger("click");
        await flushPromises();
        media.matches = true;
        change();
        await flushPromises();
        expect(motion.destroy).toHaveBeenCalledOnce();
        expect(wrapper.find("button").exists()).toBe(false);
        media.matches = false;
        change();
        await flushPromises();
        expect(createFibonacciRhythm).toHaveBeenCalledTimes(2);
    });

    it("conserve le repli SVG si le rendu échoue", async () => {
        createFibonacciRhythm.mockImplementation(() => { throw Error("Canvas"); });
        mountScene();
        await wrapper.get(".fib-play").trigger("click");
        await flushPromises();
        expect(wrapper.find("button").exists()).toBe(false);
        expect(wrapper.findAll("img")).toHaveLength(5);
    });

    it("ne monte rien après une sortie de page pendant le décodage", async () => {
        mountScene();
        let finish;
        HTMLImageElement.prototype.decode.mockReturnValue(new Promise(resolve => { finish = resolve; }));
        await wrapper.get(".fib-play").trigger("click");
        wrapper.unmount();
        wrapper = null;
        finish();
        await flushPromises();
        expect(createPhiMotion).not.toHaveBeenCalled();
        expect(createFibonacciRhythm).not.toHaveBeenCalled();
    });
});
