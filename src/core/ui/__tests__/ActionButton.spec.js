import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import ActionButton from "../components/ActionButton.vue";
import { actionButtonGeometry, actionButtonDirectionAngle, actionButtonRotationDelta } from "../actionButtonGeometry.js";

describe("ActionButton partagé", () => {
    it("raccorde le chevron au cercle et conserve une aire identique dans les quatre directions", () => {
        const chevron = mount(ActionButton, { slots: { default: "Animer" } });
        const pause = mount(ActionButton, { props: { symbol: "pause" }, slots: { default: "Pause" } });
        const svg = chevron.get("svg.btn-more__graphic");
        const arrow = svg.get(".btn-more__arrow").attributes("d");
        const [x1, y1, x2, y2, x3, y3] = arrow.match(/\d+(?:\.\d+)?/g).map(Number);
        expect(svg.attributes("viewBox")).toBe(actionButtonGeometry.viewBox);
        expect(Math.hypot(x1 - 16, y1 - 16)).toBeCloseTo(10, 5);
        expect(Math.hypot(x3 - 16, y3 - 16)).toBeCloseTo(10, 5);
        expect(x1).toBe(x3);
        expect(y2).toBe(16);
        expect((y1 + y3) / 2).toBe(16);
        // Both arms are tangent to the circle at their attachment points.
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
        expect(pause.get(".btn-more__arrow").attributes("d")).not.toBe(arrow);
        chevron.unmount();
        pause.unmount();
    });

    it("centre optiquement le chevron au repos sur son axe", () => {
        const points = actionButtonGeometry.chevron.match(/\d+(?:\.\d+)?/g).map(Number);
        const [startX, startY, tipX, tipY, endX, endY] = points;
        const shift = Number.parseFloat(actionButtonGeometry.restShift);
        expect((startX + tipX) / 2 + shift).toBeCloseTo(16.5, 6);
        expect((startY + endY) / 2).toBeCloseTo(16, 6);
        expect(tipY).toBeCloseTo(16, 6);
    });
    it("oriente le bouton par le chemin angulaire le plus court", async () => {
        const directions = ["right", "down", "left", "up"];
        for (const from of directions) for (const to of directions) {
            const delta = actionButtonRotationDelta(from, to);
            expect(Math.abs(delta)).toBeLessThanOrEqual(180);
            expect(Math.abs((actionButtonDirectionAngle(from) + delta - actionButtonDirectionAngle(to)) % 360)).toBe(0);
            expect(actionButtonRotationDelta(to, from)).toBe(-delta || 0);
        }
        const button = mount(ActionButton, { props: { direction: "up" } });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-90deg");
        await button.setProps({ direction: "left" });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-180deg");
        await button.setProps({ direction: "up" });
        expect(button.get(".btn-more__circle").attributes("style")).toContain("-90deg");
        button.unmount();
    });

    it("rend un bouton natif, transmet les attributs et respecte disabled", async () => {
        const click = vi.fn();
        const wrapper = mount(ActionButton, {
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
        const wrapper = mount(ActionButton, {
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
        const link = mount(ActionButton, {
            props: { href: "https://example.com" },
            attrs: { target: "_blank", rel: "noopener noreferrer" },
            slots: { default: "Lien" },
        });
        expect(link.get("a").attributes("href")).toBe("https://example.com");
        expect(link.get("a").attributes("rel")).toContain("noopener");
        const icon = mount(ActionButton, {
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
        const wrapper = mount(ActionButton, { props: { direction }, slots: { default: "Action" } });
        expect(wrapper.get("button").attributes("data-direction")).toBe(direction);
        expect(wrapper.get("button").attributes("data-symbol")).toBe("chevron");
        expect(wrapper.get(".btn-more__text").text()).toBe("Action");
        wrapper.unmount();
    });

    it("permet de désactiver le mouvement du chevron", () => {
        const wrapper = mount(ActionButton, { props: { direction: "up", animated: false } });
        expect(wrapper.get("button").attributes("data-animated")).toBe("false");
        wrapper.unmount();
    });
});
