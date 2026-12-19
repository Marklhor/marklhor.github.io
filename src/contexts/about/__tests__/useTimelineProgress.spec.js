import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { useTimelineProgress } from "../ui/composables/useTimelineProgress";

function mountTimeline() {
    const rootRef = ref(null);
    const Comp = defineComponent({
        setup() {
            useTimelineProgress(rootRef);
            return () => h("ol", { ref: rootRef, class: "timeline" }, [0, 1].map(() =>
                h("li", { class: "timeline__unit" }, [
                    h("span", { class: "timeline__rail" }, [h("span", { class: "timeline__dot" })]),
                ])
            ));
        },
    });
    return mount(Comp, { attachTo: document.body });
}

function mockGeometry(wrapper) {
    const position = { top: 0, first: 100, last: 500 };
    const root = wrapper.find(".timeline").element;
    root.getBoundingClientRect = vi.fn(() => ({ top: position.top, height: 1000 }));
    const dots = wrapper.findAll(".timeline__dot").map(({ element }, index) => {
        element.getBoundingClientRect = vi.fn(() => ({
            top: position.top + (index ? position.last : position.first) - 15,
            height: 30,
        }));
        return element.getBoundingClientRect;
    });
    window.dispatchEvent(new Event("resize"));
    return { position, root, dots };
}

async function scroll() {
    window.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => setTimeout(resolve, 60));
}

describe("contexts/about — progression de la timeline", () => {
    let wrapper;
    const originalHeight = window.innerHeight;

    beforeEach(() => {
        Object.defineProperty(window, "innerHeight", { value: 1000, configurable: true, writable: true });
        wrapper = mountTimeline();
    });
    afterEach(() => {
        wrapper?.unmount();
        vi.restoreAllMocks();
        Object.defineProperty(window, "innerHeight", { value: originalHeight, configurable: true, writable: true });
    });

    it("calcule la progression et les repères dans les deux sens", async () => {
        const { position, root } = mockGeometry(wrapper);
        const units = wrapper.findAll(".timeline__unit");
        expect(root.style.getPropertyValue("--tl-progress")).toBe("1.0000");
        expect(units[1].classes()).toContain("is-reached");

        position.top = 500;
        await scroll();
        expect(root.style.getPropertyValue("--tl-progress")).toBe("0.2500");
        expect(units[0].classes()).toContain("is-reached");
        expect(units[1].classes()).not.toContain("is-reached");

        position.top = 700;
        await scroll();
        expect(root.style.getPropertyValue("--tl-progress")).toBe("0.0000");
        expect(units[0].classes()).not.toContain("is-reached");
    });

    it("mesure les repères au redimensionnement et évite de les relire au scroll", async () => {
        const { position, root, dots } = mockGeometry(wrapper);
        dots.forEach((read) => read.mockClear());
        position.top = 500;
        await scroll();
        dots.forEach((read) => expect(read).not.toHaveBeenCalled());

        position.last = 720;
        window.dispatchEvent(new Event("resize"));
        expect(root.style.getPropertyValue("--timeline-end")).toBe("280px");
        dots.forEach((read) => expect(read).toHaveBeenCalledTimes(1));
    });

    it("annule la frame en attente lors du démontage", () => {
        wrapper.unmount();
        wrapper = null;
        const request = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 123);
        const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
        wrapper = mountTimeline();
        window.dispatchEvent(new Event("scroll"));
        window.dispatchEvent(new Event("scroll"));
        expect(request).toHaveBeenCalledTimes(1);
        wrapper.unmount();
        wrapper = null;
        expect(cancel).toHaveBeenCalledWith(123);
        window.dispatchEvent(new Event("scroll"));
        expect(request).toHaveBeenCalledTimes(1);
    });
});
