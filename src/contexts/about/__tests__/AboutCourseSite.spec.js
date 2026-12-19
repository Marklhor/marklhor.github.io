import { describe, it, vi, expect, afterEach } from "vitest";
import { mount, flushPromises } from "@vue/test-utils";
import AboutCourseSite from "../ui/components/AboutCourseSite.vue";
import { courseSite } from "../domain/about.content";

const factory = vi.hoisted(() => vi.fn());
vi.mock("../../../../vendor/phimotion-course/examples/contact-charge/scene.js", () => ({ mountScene: factory }));
let wrapper;
afterEach(() => {
    wrapper?.unmount();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});
function render(reduced = false) {
    const media = new EventTarget();
    media.matches = reduced;
    vi.stubGlobal("matchMedia", () => media);
    let enter;
    vi.stubGlobal("IntersectionObserver", class {
        constructor(callback) { enter = () => callback([{ isIntersecting: true }]); }
        observe() {}
        disconnect() {}
    });
    vi.stubGlobal("ResizeObserver", class {});
    wrapper = mount(AboutCourseSite, { props: { data: courseSite } });
    return { enter: () => enter?.(), media };
}
describe("Encadré des cours", () => {
    it("garde le texte et le vrai lien sans animation en mouvement réduit", async () => {
        render(true).enter();
        await flushPromises();
        expect(factory).not.toHaveBeenCalled();
        expect(wrapper.get('[data-pm-obstacle="course-link"]').attributes("href")).toBe(courseSite.link.href);
        expect(wrapper.get("#chapter-cours").text()).toBe(courseSite.title);
        expect(wrapper.find("button").exists()).toBe(false);
    });
    it("charge à proximité et libère seulement sa scène", async () => {
        const engine = { initialized: Promise.resolve(), destroy: vi.fn(), snapshot: () => ({ready:true,state:"idle"}),
            play: vi.fn(), restore: vi.fn(), setRate: vi.fn(), pause: vi.fn(),setDark: vi.fn() };
        factory.mockReturnValue(engine);
        const { enter, media } = render();
        expect(factory).not.toHaveBeenCalled();
        enter();
        await flushPromises();
        expect(factory).toHaveBeenCalledOnce();
        expect(wrapper.get("[data-pm-surface]").find("button").exists()).toBe(false);
        await wrapper.get("button[aria-expanded]").trigger("click");
        await wrapper.get('[data-command="play"]').trigger("click");
        expect(engine.play).toHaveBeenCalledOnce();
        media.matches = true;
        media.dispatchEvent(new Event("change"));
        await flushPromises();
        expect(engine.destroy).toHaveBeenCalledOnce();
        expect(wrapper.find("button").exists()).toBe(false);
    });
    it("préserve le contenu si Canvas est indisponible", async () => {
        factory.mockImplementationOnce(() => { throw Error("Canvas"); });
        render().enter();
        await flushPromises();
        expect(wrapper.get("p").text()).toBe(courseSite.paragraphs[0]);
        expect(wrapper.find(".active").exists()).toBe(false);
        expect(wrapper.find("button").exists()).toBe(false);
    });
});
