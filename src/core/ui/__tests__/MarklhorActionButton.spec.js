import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import MarklhorActionButton from "../components/MarklhorActionButton.vue";
import { actionButtonGeometry, actionButtonDirectionAngle, actionButtonRotationDelta } from "../actionButtonGeometry.js";

describe("MarklhorActionButton partagé", () => {
    it("utilise un contour continu avec la même structure au repos et en sortie", () => {
        const chevron = mount(MarklhorActionButton, { slots: { default: "Animer" } });
        const pause = mount(MarklhorActionButton, { props: { symbol: "pause" }, slots: { default: "Pause" } });
        const svg = chevron.get("svg.btn-more__graphic");
        expect(svg.attributes("viewBox")).toBe(actionButtonGeometry.viewBox);
        const commands = path => path.match(/[A-Za-z]/g);
        expect(commands(actionButtonGeometry.restContour)).toEqual(["M", "A", "C", "C", "Z"]);
        expect(commands(actionButtonGeometry.openContour)).toEqual(commands(actionButtonGeometry.restContour));
        expect(svg.get(".btn-more__contour").attributes("d")).toBe(actionButtonGeometry.restContour);
        expect(svg.get(".btn-more__contour-fallback").attributes("d")).toBe(actionButtonGeometry.openContour);
        const points = actionButtonGeometry.openContour.match(/\d+(?:\.\d+)?/g).map(Number);
        const [x1, y1, , , , , , x3, y3, , , , , x2, y2] = points;
        expect(Math.hypot(x1 - 16, y1 - 16)).toBeCloseTo(10, 5);
        expect(Math.hypot(x3 - 16, y3 - 16)).toBeCloseTo(10, 5);
        expect(x1).toBe(x3);
        expect(y2).toBe(16);
        expect((y1 + y3) / 2).toBe(16);
        // The extended arms are tangent to the circle at both junctions.
        expect((x1 - 16) * (x2 - x1) + (y1 - 16) * (y2 - y1)).toBeCloseTo(0, 4);
        expect((x3 - 16) * (x2 - x3) + (y3 - 16) * (y2 - y3)).toBeCloseTo(0, 4);
        const rotate = (x, y, angle) => [
            16 + (x - 16) * Math.cos(angle) - (y - 16) * Math.sin(angle),
            16 + (x - 16) * Math.sin(angle) + (y - 16) * Math.cos(angle),
        ];
        const area = ([[a, b], [c, d], [e, f]]) => Math.abs(a * (d - f) + c * (f - b) + e * (b - d)) / 2;
        const areas = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2].map(angle => area([
            rotate(x1, y1, angle), rotate(x2, y2, angle), rotate(x3, y3, angle),
        ]));
        for (const value of areas) expect(value).toBeCloseTo((y3 - y1) / 2 * (x2 - x1), 8);
        expect(pause.get(".btn-more__arrow").attributes("d")).toBe(actionButtonGeometry.pause);
        expect(pause.find(".btn-more__contour-fallback").exists()).toBe(false);
        chevron.unmount();
        pause.unmount();
    });

    it("réserve la barre au chevron qui la demande et conserve le contour partagé", async () => {
        const wrapper = mount(MarklhorActionButton, { props: { direction: "up" } });
        expect(wrapper.find(".btn-more__end-bar").exists()).toBe(false);
        await wrapper.setProps({ endBar: true });
        expect(wrapper.get(".btn-more__end-bar").attributes("d")).toBe(actionButtonGeometry.endBar);
        expect(wrapper.get(".btn-more__arrow").attributes("d")).toBe(actionButtonGeometry.chevronBeforeBar);
        expect(wrapper.get(".btn-more__contour").attributes("d")).toBe(actionButtonGeometry.restContour);
        await wrapper.setProps({ symbol: "pause" });
        expect(wrapper.find(".btn-more__end-bar").exists()).toBe(false);
        wrapper.unmount();
    });

    it("centre le chevron au repos sur son axe", () => {
        const points = actionButtonGeometry.chevron.match(/\d+(?:\.\d+)?/g).map(Number);
        const [startX, startY, tipX, tipY, endX, endY] = points;
        expect((startX + tipX) / 2).toBe(16);
        expect((startY + endY) / 2).toBeCloseTo(16, 6);
        expect(tipY).toBeCloseTo(16, 6);
        expect(startX).toBe(endX);
    });
    it("oriente le bouton par le chemin angulaire le plus court", async () => {
        const directions = ["right", "down", "left", "up"];
        for (const from of directions) for (const to of directions) {
            const delta = actionButtonRotationDelta(from, to);
            expect(Math.abs(delta)).toBeLessThanOrEqual(180);
            expect(Math.abs((actionButtonDirectionAngle(from) + delta - actionButtonDirectionAngle(to)) % 360)).toBe(0);
            expect(actionButtonRotationDelta(to, from)).toBe(-delta || 0);
        }
        const button = mount(MarklhorActionButton, { props: { direction: "up", animated: false } });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-90deg");
        await button.setProps({ direction: "left" });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-180deg");
        await button.setProps({ direction: "up" });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-90deg");
        button.unmount();
    });

    it("rétracte la pointe avant la rotation et la libère après celle-ci", async () => {
        vi.useFakeTimers();
        const button = mount(MarklhorActionButton, { props: { direction: "up" } });
        try {
            const circle = () => button.get(".btn-more__circle");
            await button.setProps({ direction: "down" });
            expect(circle().attributes("data-turning")).toBe("true");
            expect(circle().attributes("style")).toContain("-90deg");
            await vi.advanceTimersByTimeAsync(159);
            expect(circle().attributes("style")).toContain("-90deg");
            await vi.advanceTimersByTimeAsync(1);
            expect(circle().attributes("style")).toContain("90deg");
            expect(circle().attributes("data-turning")).toBe("true");
            await vi.advanceTimersByTimeAsync(392);
            expect(circle().attributes("data-turning")).toBeUndefined();
        } finally {
            button.unmount();
            vi.useRealTimers();
        }
    });

    it("annule une rotation en attente si la direction revient ou si le bouton est démonté", async () => {
        vi.useFakeTimers();
        const button = mount(MarklhorActionButton, { props: { direction: "up" } });
        try {
            await button.setProps({ direction: "down" });
            await vi.advanceTimersByTimeAsync(80);
            await button.setProps({ direction: "up" });
            expect(button.get(".btn-more__circle").attributes("data-turning")).toBeUndefined();
            await vi.advanceTimersByTimeAsync(600);
            expect(button.get(".btn-more__circle").attributes("style")).toContain("-90deg");
            await button.setProps({ direction: "left" });
            expect(vi.getTimerCount()).toBe(1);
        } finally {
            button.unmount();
            expect(vi.getTimerCount()).toBe(0);
            vi.useRealTimers();
        }
    });

    it("rend un bouton natif, transmet les attributs et respecte disabled", async () => {
        const click = vi.fn();
        const wrapper = mount(MarklhorActionButton, {
            props: { symbol: "pause" },
            attrs: { disabled: true, onClick: click, "aria-label": "Pause" },
            slots: { default: "Pause" },
        });
        const button = wrapper.get("button");
        expect(button.attributes("type")).toBe("button");
        expect(button.attributes("disabled")).toBeDefined();
        expect(button.attributes("aria-label")).toBe("Pause");
        expect(button.attributes("data-symbol")).toBe("pause");
        expect(button.attributes("data-direction")).toBeUndefined();
        expect(wrapper.get(".btn-more__circle").attributes("aria-hidden")).toBe("true");
        await button.trigger("click");
        expect(click).not.toHaveBeenCalled();
        wrapper.unmount();
    });

    it("transmet le lien et la valeur aria-current au routeur", async () => {
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [{ path: "/a-propos", component: { template: "<div/>" } }],
        });
        await router.push("/a-propos");
        const wrapper = mount(MarklhorActionButton, {
            props: { to: { path: "/a-propos", query: { section: "renault" } } },
            attrs: { "aria-current": "location" },
            slots: { default: "Renault" },
            global: { plugins: [router] },
        });
        expect(wrapper.get("a").attributes("href")).toContain("section=renault");
        expect(wrapper.get("a").attributes("aria-current")).toBe("location");
        wrapper.unmount();
    });

    it("rend un lien externe ou une commande à icône seule nommée", () => {
        const link = mount(MarklhorActionButton, {
            props: { href: "https://example.com" },
            attrs: { target: "_blank", rel: "noopener noreferrer" },
            slots: { default: "Lien" },
        });
        expect(link.get("a").attributes("href")).toBe("https://example.com");
        expect(link.get("a").attributes("rel")).toContain("noopener");
        const icon = mount(MarklhorActionButton, {
            props: { iconOnly: true, direction: "left" },
            attrs: { "aria-label": "Précédent" },
        });
        expect(icon.get("button").attributes("aria-label")).toBe("Précédent");
        expect(icon.get("button").attributes("data-direction")).toBe("left");
        expect(icon.find(".btn-more__text").exists()).toBe(false);
        link.unmount();
        icon.unmount();
    });

    it.each(["right", "left", "up", "down"])("oriente le chevron vers %s", direction => {
        const wrapper = mount(MarklhorActionButton, { props: { direction }, slots: { default: "Action" } });
        expect(wrapper.get("button").attributes("data-direction")).toBe(direction);
        expect(wrapper.get("button").attributes("data-symbol")).toBe("chevron");
        expect(wrapper.get(".btn-more__text").text()).toBe("Action");
        wrapper.unmount();
    });

    it("permet de désactiver le mouvement du chevron", () => {
        const wrapper = mount(MarklhorActionButton, { props: { direction: "up", animated: false } });
        expect(wrapper.get("button").attributes("data-animated")).toBe("false");
        wrapper.unmount();
    });
});
