import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { routes } from "../../index";
import { confirmPlanning, reviewPlanning } from "../application/reviewPlanning";
import { returnTrial } from "../domain/acceptance";
import SupplierReturn from "../ui/SupplierReturn.vue";
import CommitteeReview from "../ui/CommitteeReview.vue";

describe("Mission 07 · intégration Vue", () => {
    it("charge la page autonome depuis le contexte Méthode", async () => {
        const route = routes.find(entry => entry.name === "method-mission");
        expect(route.meta.footerNearEnd).toBe(true);
        expect((await route.component()).default).toBeDefined();
    });

    it("n’engage pas le planning tant que le coût maximal reste faux", () => {
        const input = {
            price:"1200", answer:"client2", threshold:"24", tiePlan:"client1",
            tieReason:"delivery", budget:"client2", maximum:"450",
        };
        const state = {events:[]};
        expect(confirmPlanning(state,input)).toBe(false);
        expect(state.events).toHaveLength(0);
        input.maximum = "2950";
        expect(reviewPlanning(input).every(row => row.ok)).toBe(true);
        expect(confirmPlanning(state,input)).toBe(true);
        expect(state.events).toHaveLength(1);
    });

    it("relie les sept questions du comité à sept champs distincts", () => {
        const wrapper = mount(CommitteeReview,{props:{comparison:[]}});
        expect(wrapper.findAll("input")).toHaveLength(3);
        expect(wrapper.findAll("select")).toHaveLength(4);
        wrapper.unmount();
    });

    it.each([false,true])("restitue les 14 lignes et les choix du joueur, dernier essai %s", async final => {
        const wrapper = mount(SupplierReturn,{props:{trial:returnTrial(),final}});
        expect(wrapper.findAll("tbody tr")).toHaveLength(14);
        const [parts,changes] = wrapper.findAll("input");
        await parts.setValue("D3 D2 R8");
        await changes.setValue("aucune");
        await wrapper.get("select").setValue("sign");
        await wrapper.get('[data-action="checkReturn"]').trigger("click");
        expect(wrapper.emitted("confirm")[0][0]).toMatchObject({parts:"D3 D2 R8",changes:"aucune",decision:"sign"});
        wrapper.unmount();
    });
});