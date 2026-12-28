import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import MissionPage from "../ui/MissionPage.vue";

let wrapper;
const originalMethods = new Map(["getAnimations", "scrollIntoView", "scrollTo"].map(name =>
    [name, Object.getOwnPropertyDescriptor(Element.prototype, name)]));
beforeEach(async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    vi.spyOn(HTMLMediaElement.prototype,"pause").mockImplementation(() => {});
    vi.spyOn(DOMParser.prototype,"parseFromString").mockImplementation(() => {
        throw new Error("Un écran ne doit pas interpréter une chaîne HTML");
    });
    Element.prototype.getAnimations = () => [];
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.scrollTo = vi.fn();
    wrapper = mount(MissionPage, {
        attachTo: document.body,
        global: { stubs: { BackToTop:true, RouterLink:true } },
    });
    await nextTick();
});

afterEach(() => {
    wrapper?.unmount();
    for (const [name, descriptor] of originalMethods) {
        if (descriptor) Object.defineProperty(Element.prototype, name, descriptor);
        else delete Element.prototype[name];
    }
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

describe("Mission 07 · écrans Vue", () => {
    it("affiche les neuf pièces et les trois interlocuteurs sans interpréter de HTML", async () => {
        expect(wrapper.findAll("#tabs button")).toHaveLength(9);
        await wrapper.get('[data-doc="5"]').trigger("click");
        expect(wrapper.findAll("#doc tbody tr")).toHaveLength(30);
        const people = wrapper.findAll("[data-person]");
        expect(people).toHaveLength(3);
        for (const person of people) await person.trigger("click");
        expect(wrapper.vm.session.state.met.size).toBe(3);
    });

    it("dessine le Gardien en SVG dans les deux scènes et permet le rejeu", () => {
        expect(wrapper.get("#scene rect").element.namespaceURI).toBe("http://www.w3.org/2000/svg");
        expect(wrapper.find(".opponent svg rect").exists()).toBe(true);
        expect(wrapper.get("#game").text()).not.toContain("<svg");
        const session = wrapper.vm.session;
        for (let i=0; i<2; i++) session.showVictoryScenes();
        for (const id of ["#scene", "#podium"]) expect(wrapper.findAll(id+" .bubble")).toHaveLength(1);
    });

    it("affiche les signes stricts dans la règle et le récapitulatif", async () => {
        const session = wrapper.vm.session;
        session.go(2);
        for (const name of ["left","right"]) {
            const field = wrapper.get("select[name="+name+"]");
            await field.setValue("1");
            await field.trigger("input");
        }
        expect(wrapper.get("#code").text()).toContain("< x <");
        session.go(3);
        expect(wrapper.get("#game pre").text()).toContain("< x <");
    });

    async function selectAnswer(name, index) {
        await wrapper.get('input[name="'+name+'"][value="'+index+'"]').setValue();
    }

    it("retire les résultats et le devis devenus caducs à la réception", async () => {
        const session = wrapper.vm.session;
        session.go(4);
        await selectAnswer("refactor", 1);
        await wrapper.get('[data-action="compare"]').trigger("click");
        expect(wrapper.findAll("#regression tbody tr")).toHaveLength(8);
        await selectAnswer("refactor", 0);
        expect(wrapper.find("#regression table").exists()).toBe(false);
        await selectAnswer("offer", 0);
        await nextTick();
        await selectAnswer("counter", 0);
        await wrapper.get('[data-action="sign"]').trigger("click");
        expect(session.state.contract.cost).toBe(1400);
        await selectAnswer("offer", 2);
        expect(session.state.contract).toBeNull();
        expect(wrapper.find('[name="counter"]').exists()).toBe(false);
        expect(wrapper.get("#deal").text()).toBe("");
    });

    it("ne compte qu’une fois le même point de mesure du banc B17", async () => {
        const session = wrapper.vm.session;
        session.go(5);
        const point = wrapper.get('[data-station="0"]');
        await point.trigger("click");
        await point.trigger("click");
        expect(session.state.probes).toEqual([0]);
        expect(point.text()).toContain("mm");
    });

    it("attend la validation du plan de surveillance avant de relever les séries", async () => {
        const session = wrapper.vm.session;
        session.go(6);
        expect(wrapper.get('[data-series="0"]').element.disabled).toBe(true);
        await wrapper.get('[data-action="scope"]').trigger("click");
        expect(wrapper.get("#scopeHint").text()).not.toBe("");
        for (const [field, value] of Object.entries({ period: "full", metric: "raw", threshold: "none" })) {
            await wrapper.get("#qc-"+field).setValue(value);
        }
        await wrapper.get('[data-action="scope"]').trigger("click");
        await nextTick();
        const series = wrapper.get('[data-series="0"]');
        expect(series.element.disabled).toBe(false);
        await series.trigger("click");
        await series.trigger("click");
        expect(session.state.collection).toEqual([0]);
    });

    it("invalide le relevé à J+37 dès que la correction change", async () => {
        wrapper.vm.session.go(7);
        await wrapper.get('[name="patch"][value="1"]').setValue();
        await wrapper.get('[data-action="run37"]').trigger("click");
        expect(wrapper.findAll("#proof37 tbody tr")).toHaveLength(8);
        await wrapper.get('[name="patch"][value="0"]').setValue();
        expect(wrapper.vm.session.state.proof).toBeNull();
        expect(wrapper.findAll("#proof37 tbody tr")).toHaveLength(0);
    });

    it("conserve le numéro, la réponse et la correction au retour sur une étape", async () => {
        const session=wrapper.vm.session;
        await wrapper.get('select[name="type2"]').setValue("1");
        await wrapper.get('select[name="type2"]').trigger("input");
        session.go(1);
        await nextTick();
        expect(wrapper.findAll('#game input[name^="score"]')).toHaveLength(3);
        session.go(0);
        await nextTick();
        expect(wrapper.get('[name="type2"]').element.value).toBe("1");
        expect(wrapper.findAll('#num-type2')).toHaveLength(1);
        await wrapper.get('[data-action="submit"]').trigger("click");
        expect(wrapper.get("#pending42").text()).not.toBe("");
    });
});