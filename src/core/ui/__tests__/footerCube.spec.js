import { afterEach, describe, expect, it, vi } from "vitest";
import { useFooterCube } from "../composables/useFooterCube";
import { mount } from "@vue/test-utils";

let wrapper;
afterEach(() => {
    wrapper?.unmount();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function setup(reduced = false) {
    let next;
    vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback) => {
        next = callback;
        return 1;
    }));
    vi.stubGlobal("cancelAnimationFrame", () => { next = undefined; });
    const createRange = document.createRange.bind(document);
    vi.spyOn(document, "createRange").mockImplementation(() => {
        const range = createRange();
        range.getBoundingClientRect = () => {
            expect(range.toString()).toBe("o");
            return { left: 90, top: 10, width: 20, height: 20 };
        };
        return range;
    });
    wrapper = mount({
        setup: useFooterCube,
        template: '<p ref="wordmark">Marklhor</p><svg ref="mark"/><svg ref="trail" visibility="hidden"><use v-for="i in 64" :key="i"/></svg>',
    });
    const [mark, trail] = wrapper.findAll("svg").map((el) => el.element);
    mark.getBoundingClientRect = () => ({ left: 280, top: 0, width: 40, height: 40 });
    return { mark, trail, controls: wrapper.vm, frame(time) {
        const callback = next;
        next = undefined;
        callback(time);
    }};
}

describe("footer cube", () => {
    const mouse = { pointerType: "mouse" };

    it("retraces all 64 transforms, joints and outlines at the same times", () => {
        const { controls, frame, mark, trail } = setup();
        const pose = () => [mark.style.cssText, trail.innerHTML];
        const times = [80, 250, 500, 930, 1050, 1300, 1650, 2110, 2520];
        controls.activate();
        frame(0);
        const snapshots = times.map(time => {
            frame(time);
            return pose();
        });
        expect(new Set(snapshots.map(([, pieces]) => pieces)).size).toBe(times.length);
        frame(2700);
        expect(trail.children).toHaveLength(64);
        for (const piece of trail.children) {
            expect(piece.getAttribute("transform")).toContain("translate(-200 0)");
        }
        for (let i = times.length - 1; i >= 0; i--) {
            frame(5400 - times[i]);
            expect(pose()).toEqual(snapshots[i]);
        }
        frame(5400);
        expect(mark.style.opacity).toBe("");
        expect(mark.style.fillOpacity).toBe("");
        expect(trail.getAttribute("visibility")).toBe("hidden");
    });

    it.each([90, 540, 1420, 2210])("reverses repeated hovers at %i ms", time => {
        const { controls, frame, trail } = setup();
        controls.enter(mouse);
        frame(0);
        frame(time);
        const snapshot = trail.innerHTML;
        controls.leave(mouse);
        frame(time + 60);
        expect(trail.innerHTML).not.toBe(snapshot);
        controls.enter(mouse);
        frame(time + 120);
        expect(trail.innerHTML).toBe(snapshot);
        controls.leave(mouse);
        frame(2 * time + 120);
        expect(trail.getAttribute("visibility")).toBe("hidden");
    });

    it("opens the front corner first and preserves the 1650 ms flight window", () => {
        const { controls, frame, trail } = setup();
        controls.enter(mouse);
        frame(0);
        frame(150);
        const joint = node => Number(node.style.getPropertyValue("--joint"));
        expect(joint(trail.firstElementChild)).toBe(0);
        expect(joint(trail.lastElementChild)).toBeGreaterThan(0);
        const rotating = () => Array.from(trail.children).filter(node =>
            !node.getAttribute("transform").includes("rotate(0)"));
        frame(1050);
        expect(rotating()).toHaveLength(0);
        frame(1462.5);
        expect(rotating().length).toBeGreaterThan(0);
        expect(rotating().length).toBeLessThan(64);
        frame(2700);
        expect(Array.from(trail.children).every(node => node.getAttribute("opacity") === "0")).toBe(true);
        controls.leave(mouse);
        frame(8000);
        frame(9650);
        expect(rotating()).toHaveLength(0);
        expect(trail.getAttribute("visibility")).toBe("visible");
        frame(10700);
        expect(trail.getAttribute("visibility")).toBe("hidden");
    });

    it("does not start when motion is reduced", () => {
        setup(true).controls.activate();
        expect(requestAnimationFrame).not.toHaveBeenCalled();
    });
});
