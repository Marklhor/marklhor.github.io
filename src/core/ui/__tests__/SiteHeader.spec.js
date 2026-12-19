import { describe, it, expect, beforeEach, afterEach } from "vitest";

import { mount } from "@vue/test-utils";

import { createRouter, createMemoryHistory } from "vue-router";

import SiteHeader from "../components/SiteHeader.vue";

import { readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";

import path from "node:path";
import { site } from "../../domain";

const Stub = { template: "<div />" };

function makeRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", name: "home", component: Stub },
            { path: "/a-propos", name: "about", component: Stub },
        ],
    });
}

async function mountHeader(props = {}, startAt = "/") {
    const router = makeRouter();
    await router.push(startAt);
    await router.isReady();
    const wrapper = mount(SiteHeader, {
        props,
        global: { plugins: [router], stubs: { teleport: true } },
        attachTo: document.body,
    });
    return { wrapper, router };
}

describe("core/ui/components/SiteHeader", () => {
    beforeEach(() => document.documentElement.classList.remove("menu-open"));
    afterEach(() => document.documentElement.classList.remove("menu-open"));

    it("délègue le menu au composant SiteMenu (bouton burger présent)", async () => {
        const { wrapper } = await mountHeader();
        expect(wrapper.findComponent({ name: "SiteMenu" }).exists() || wrapper.find("button.nav__burger").exists()).toBe(true);
    });

    it("affiche l'identité animée dans la nav quand showIdentity (page about)", async () => {
        const { wrapper } = await mountHeader({ showIdentity: true });
        expect(wrapper.find(".nav__identity").exists()).toBe(true);
        expect(wrapper.find(".nav__identity").text()).toContain(site.identity.name);
    });

    it("header (nav) : sous-titre compact « DEV INDUS IA RQTH » sous le nom, à toutes les tailles", async () => {
        const { wrapper } = await mountHeader({ showIdentity: true });
        const identity = wrapper.find(".nav__identity");
        const short = identity.find(".nav__short");
        expect(short.exists()).toBe(true);
        expect(short.find(".identity__role").text()).toBe(site.identity.header.role);
        expect(short.find(".tag--rqth").text()).toBe(site.identity.header.tag);
        expect(short.text()).not.toContain("junior");
        /* RQTH sur la MÊME ligne que « Dev Indus IA » */
        expect(short.text().replace(/\s+/g, " ").trim()).toBe(`${site.identity.header.role} ${site.identity.header.tag}`);
        /* plus d'intitulé complet dans le header, même en desktop */
        expect(identity.find(".nav__full").exists()).toBe(false);
        expect(identity.text()).not.toContain(site.identity.full[0].role);
        expect(identity.text()).not.toContain(site.identity.full[1].role);
    });

    it("l'identité du header ne change jamais de position : pas d'animation d'entrée dans la nav (elle suit le header)", () => {
        const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../styles/03-layout.css");
        const css = readFileSync(cssPath, "utf-8");
        expect(css).toMatch(/\.identity.nav__identity > span\s*\{[^}]*animation:\s*none[^}]*transform:\s*none/s);
        /* le nom du header ne passe jamais sur 2 lignes */
        expect(css).toMatch(/\.nav__identity \.identity__name[^{]*\{[^}]*white-space:\s*nowrap/s);
    });

    it("n'affiche pas l'identité par défaut (page home)", async () => {
        const { wrapper } = await mountHeader();
        expect(wrapper.find(".nav__identity").exists()).toBe(false);
    });
});
