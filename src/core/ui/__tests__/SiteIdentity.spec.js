import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import SiteIdentity from "../components/SiteIdentity.vue";

import { readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";

import path from "node:path";
import { site } from "../../domain";

const router = createRouter({
    history: createMemoryHistory(),
    routes: site.menu.items.filter(item => item.to).map(item => ({ path: item.to, component: { template: "<div/>" } })),
});

describe("core/ui/components/SiteIdentity", () => {
    it("rend un h1 par défaut avec le nom", () => {
        const wrapper = mount(SiteIdentity, { global: { plugins: [router] } });
        expect(wrapper.find("h1").text()).toContain(site.identity.name);
        expect(wrapper.find(".tag--rqth").text()).toBe(site.identity.full.find((l) => l.tag).tag);
    });

    it("alignement à gauche sur la même verticale : le tag n'a pas de marge gauche", () => {
        const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../styles/04-components.css");
        const css = readFileSync(cssPath, "utf-8");
        expect(css).toMatch(/\.identity \.tag\s*\{[^}]*margin-left:\s*0/s);
        expect(css).toMatch(/\.identity__line\s*\{[^}]*display:\s*block/s);
    });

    it("sous-titre en 3 lignes : rôle, 'Chef de projet en acquisition…', RQTH", () => {
        const wrapper = mount(SiteIdentity, { props: { as: "h1" }, global: { plugins: [router] } });
        const lines = wrapper.findAll(".identity__line");
        expect(lines.length).toBe(3);
        expect(lines[0].text()).toContain("Concepteur Développeur");
        expect(lines[0].text()).toContain("d'applications");
        /* 'Chef de projet' même style que le lien (classe identity__role) */
        const role = lines[1].find(".identity__role");
        expect(role.exists()).toBe(true);
        expect(role.text()).toBe("Chef de projet");
        expect(lines[1].text()).toContain("en acquisition de moyens industriels");
        expect(lines[2].find(".tag--rqth").exists()).toBe(true);
    });

    it("rend un h2 quand as='h2'", () => {
        const wrapper = mount(SiteIdentity, { props: { as: "h2" }, global: { plugins: [router] } });
        expect(wrapper.find("h2").exists()).toBe(true);
        expect(wrapper.find("h1").exists()).toBe(false);
    });

    it("rend un router-link quand as='router-link' avec la cible `to`", () => {
        const wrapper = mount(SiteIdentity, { props: { as: "router-link", to: "/a-propos" }, global: { plugins: [router] } });
        const link = wrapper.find(".identity__name a");
        expect(link.exists()).toBe(true);
        expect(link.attributes("href")).toMatch(/a-propos$/);
    });

    it("accepte un sous-titre personnalisé via le slot", () => {
        const wrapper = mount(SiteIdentity, {
            slots: { subtitle: "Dev d'applications <>" },
            global: { plugins: [router] },
        });
        expect(wrapper.find(".identity__subtitle").text()).toContain("Dev d'applications <>");
    });
});
