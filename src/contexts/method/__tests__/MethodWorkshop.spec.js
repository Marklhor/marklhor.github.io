import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MethodWorkshop from "../ui/components/MethodWorkshop.vue";
import CycleBoard from "../ui/components/CycleBoard.vue";
import ExercisePanel from "../ui/components/ExercisePanel.vue";

const storageKey = "marklhor.pdca.v17.atelier";
let page;

beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
    page = mount(MethodWorkshop);
});

afterEach(() => {
    page?.unmount();
    localStorage.removeItem(storageKey);
    vi.unstubAllGlobals();
});

describe("Ateliers Vue", () => {
    it.each([
        ["simple", "solution"],
        ["solution", "tests"],
        ["solution", "challenge"],
        ["tests", "challenge"],
    ])("ouvre le corrigé %s puis suit son raccourci vers %s", async (from, to) => {
        const dialog = page.get("#lesson").element;
        dialog.showModal = () => { dialog.open = true; };
        dialog.close = () => { dialog.open = false; };
        const tab = key => page.get(`#lesson nav [data-view="${key}"]`);
        for (const lab of page.findAll("#cases button")) {
            await lab.trigger("click");
            await page.get("#overview").trigger("click");
            await tab(from).trigger("click");
            const body = page.get("#lessonBody");
            const previous = body.text();
            await body.get(`button[data-view="${to}"]`).trigger("click");
            expect(tab(to).attributes("aria-pressed")).toBe("true");
            expect(body.text()).not.toBe(previous);
            expect(dialog.open).toBe(true);
            await page.get("#lesson [data-close]").trigger("click");
        }
    });
    it("ouvre le cube de démonstration sans accéder à la sauvegarde du visiteur", async () => {
        page.unmount();
        const storage = { getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn() };
        vi.stubGlobal("localStorage", storage);
        vi.stubGlobal("matchMedia", () => ({
            matches: true,
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        }));
        // jsdom ne fournit pas les méthodes du dialogue natif.
        page = mount(MethodWorkshop, {
            props: { demo: true },
            global: {
                mixins: [
                    {
                        mounted() {
                            if (this.$el instanceof HTMLDialogElement) {
                                this.$el.showModal = () => {
                                    this.$el.open = true;
                                };
                                this.$el.close = () => {
                                    this.$el.open = false;
                                };
                            }
                        },
                    },
                ],
            },
        });
        expect(page.get("#trophy8").element.open).toBe(true);
        expect(page.get("#counter9").text()).toBe("6/6");
        expect(page.findAll(".lit8")).toHaveLength(6);
        expect(page.find("#preferences10").exists()).toBe(false);
        for (const tab of page.findAll("#tabs9 button")) {
            expect(tab.element.disabled).toBe(false);
            await tab.trigger("click");
        }
        await page.get("#close8").trigger("click");
        await page.get('[data-mode="challenge"]').trigger("click");
        expect(page.get("#counter9").text()).toBe("0/6");
        for (const operation of Object.values(storage)) expect(operation).not.toHaveBeenCalled();
    });
    it("synchronise le cycle et la question des six ateliers", async () => {
        expect(page.getComponent(CycleBoard).exists()).toBe(true);
        expect(page.getComponent(ExercisePanel).exists()).toBe(true);
        const labs = page.findAll("#cases button");
        expect(labs).toHaveLength(6);
        for (const lab of labs) {
            await lab.trigger("click");
            expect(page.get("#heading").text()).toBe(lab.attributes("title"));
            expect(page.get(".art").attributes("aria-label")).toBe(lab.attributes("title"));
            expect(page.get("#score").text()).toMatch(/\d \/ 8/);
        }
    });

    it("isole les deux modes et déverrouille le défi après observation", async () => {
        const first = '[data-group="h"][data-value="0"]';
        await page.get(first).trigger("click");
        await page.get('[data-mode="challenge"]').trigger("click");
        expect(page.get(first).element.disabled).toBe(true);
        for (const action of [0, 1]) await page.get(`[data-action="${action}"]`).trigger("click");
        expect(page.get(first).element.disabled).toBe(false);
        expect(page.get(first).attributes("aria-pressed")).toBe("false");
        await page.get('[data-mode="discover"]').trigger("click");
        expect(page.get(first).attributes("aria-pressed")).toBe("true");
    });

    it("retrouve le choix au remontage uniquement si la mémorisation est activée", async () => {
        await page.get('#cases [data-lab="5"]').trigger("click");
        await page.get('[data-group="h"][data-value="2"]').trigger("click");
        expect(localStorage.getItem(storageKey)).toBeNull();
        await page.get("#remember9").setValue(true);
        page.unmount();
        page = mount(MethodWorkshop);
        expect(page.get('#cases [data-lab="5"]').attributes("aria-pressed")).toBe("true");
        expect(page.get('[data-group="h"][data-value="2"]').attributes("aria-pressed")).toBe("true");
        await page.get("#remember9").setValue(false);
        expect(localStorage.getItem(storageKey)).toBeNull();
    });
    it("rejoue un cycle complet et ne débloque que le premier badge", async () => {
        const click = async (selector) => {
            const button = page.get(selector);
            expect(button.element.disabled).toBe(false);
            await button.trigger("click");
        };
        const choice = (group, value) => click(`[data-group="${group}"][data-value="${value}"]`);
        const command = (name) => click(`[data-cmd="${name}"]`);
        await choice("h", 1);
        await command("probe");
        await command("build");
        await choice("m", 1);
        await choice("p", 0);
        await command("run");
        expect(page.get("#score").text()).toBe("8 / 8");
        await command("review");
        await choice("reason", 1);
        await command("confirm");
        await command("start");
        await choice("expect", 1);
        await command("target");
        await choice("patch", 1);
        await command("bench");
        expect(page.get("#score").text()).toBe("9 / 9");
        await command("handoff");
        await choice("approval", 0);
        await choice("message", 0);
        await command("award");
        expect(page.get("#cubeBtn").text()).toContain("1/6");
        expect(page.findAll(".tile8.lit8")).toHaveLength(1);
        expect(page.get("#tabs9 button:last-child").element.disabled).toBe(true);
    });
});

describe("Reprise d’une session V17", () => {
    async function reloadWith(change) {
        await page.get("#remember9").setValue(true);
        const snapshot = JSON.parse(localStorage.getItem(storageKey));
        page.unmount();
        delete snapshot.version;
        change(snapshot);
        const raw = JSON.stringify(snapshot);
        localStorage.setItem(storageKey, raw);
        page = mount(MethodWorkshop);
        return raw;
    }

    it.each([
        { won: true, log: [] },
        { step: 2, log: [{ h: 0, m: 99, p: 0 }] },
        { field: true, stage: 2, trial: 0 },
        { won: true, done: true, log: [{ h: 1, m: 1, p: 0 }], message: 0 },
    ])("isole un atelier incohérent et conserve les autres choix · %j", async (invalid) => {
        const raw = await reloadWith((data) => {
            Object.assign(data.modes[0][0], invalid);
            data.modes[0][1].h = 1;
        });
        expect(page.findAll(".lit8")).toHaveLength(0);
        expect(page.get('[role="alert"]').text()).toMatch(/sauvegarde/i);
        await page.get('#cases [data-lab="1"]').trigger("click");
        expect(page.get('[data-group="h"][data-value="1"]').attributes("aria-pressed")).toBe("true");
        expect(localStorage.getItem(storageKey)).toBe(raw);
    });

    it.each([{ doc: 8, built: true }, { picks: [1, 1] }, { view: [99, 1, 0, 0, 0, 0, 0] }])(
        "écarte un dossier de mission incohérent · %j",
        async (invalid) => {
            const raw = await reloadWith((data) => Object.assign(data.files9[0], invalid));
            expect(page.get('[role="alert"]').text()).toMatch(/sauvegarde/i);
            expect(localStorage.getItem(storageKey)).toBe(raw);
        },
    );
    it("refuse un format inconnu sans en écraser la source", async () => {
        const raw = await reloadWith((data) => {
            data.version = 999;
        });
        expect(page.get("#remember9").element.checked).toBe(false);
        expect(localStorage.getItem(storageKey)).toBe(raw);
    });
    it("ignore une sauvegarde tronquée et prévient le visiteur", () => {
        page.unmount();
        localStorage.setItem(storageKey, "{");
        page = mount(MethodWorkshop);
        expect(page.get('[role="alert"]').text()).toMatch(/sauvegarde/i);
        expect(page.findAll("#cases button")).toHaveLength(6);
    });
});
