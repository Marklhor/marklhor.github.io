import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import { mount } from "@vue/test-utils";

import { createRouter, createMemoryHistory } from "vue-router";

import { readFileSync } from "node:fs";

import { fileURLToPath } from "node:url";

import path from "node:path";

import SiteMenu from "../components/SiteMenu.vue";
import { site } from "../../domain";

const Stub = { template: "<div />" };

function makeRouter() {
    return createRouter({
        history: createMemoryHistory(),
        routes: site.menu.items.filter(item => item.to).map(item => ({ path: item.to, component: Stub })),
    });
}

async function mountMenu(startAt = "/") {
    const router = makeRouter();
    await router.push(startAt);
    await router.isReady();
    const wrapper = mount(SiteMenu, {
        global: { plugins: [router], stubs: { teleport: true } }, // overlay rendu inline en test
        attachTo: document.body,
    });
    return { wrapper, router };
}

describe("core/ui/components/SiteMenu — menu plein page 100% Vue", () => {
    beforeEach(() => document.documentElement.classList.remove("menu-open"));
    afterEach(() => document.documentElement.classList.remove("menu-open"));

    it("passe de l’aide à l’installation native puis revient à l’aide après annulation", async () => {
        const { wrapper } = await mountMenu();
        await wrapper.get(".nav__burger").trigger("click");
        const action = ".nav__install button";
        expect(wrapper.get(action).text()).toBe(site.menu.installHelp);
        const prompt = vi.fn().mockResolvedValue({ outcome: "dismissed" });
        const invite = () => window.dispatchEvent(Object.assign(
            new Event("beforeinstallprompt", { cancelable: true }), { prompt }
        ));
        invite();
        await wrapper.vm.$nextTick();
        expect(prompt).not.toHaveBeenCalled();
        expect(wrapper.get(action).text()).toBe(site.menu.install);
        await wrapper.get(action).trigger("click");
        expect(prompt).toHaveBeenCalledTimes(1);
        expect(wrapper.get(action).text()).toBe(site.menu.installHelp);
        invite();
        await wrapper.vm.$nextTick();
        expect(wrapper.get(action).text()).toBe(site.menu.install);
        window.dispatchEvent(new Event("appinstalled"));
        await wrapper.vm.$nextTick();
        expect(wrapper.find(action).exists()).toBe(false);
        wrapper.unmount();
    });

    it("masque les deux actions quand le portfolio est déjà ouvert comme application", async () => {
        vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
        try {
            const { wrapper } = await mountMenu();
            await wrapper.get(".nav__burger").trigger("click");
            expect(wrapper.find(".nav__install").exists()).toBe(false);
            wrapper.unmount();
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it("bouton d'accès = vrai <button> avec aria-expanded/aria-controls/aria-label ; menu absent tant que fermé", async () => {
        const { wrapper } = await mountMenu();
        const burger = wrapper.find("button.nav__burger");
        expect(burger.exists()).toBe(true);
        expect(burger.attributes("aria-expanded")).toBe("false");
        expect(burger.attributes("aria-controls")).toBe("nav-menu");
        expect(burger.attributes("aria-label")).toBe(site.menu.burger.open);
        expect(wrapper.find(".nav__menu").exists()).toBe(false);
    });

    it("clic burger -> overlay plein page (v-if) + html.menu-open + aria-expanded + croix", async () => {
        const { wrapper } = await mountMenu();
        await wrapper.find("button.nav__burger").trigger("click");
        const menu = wrapper.find(".nav__menu");
        expect(menu.exists()).toBe(true);
        expect(wrapper.find("button.nav__burger").attributes("aria-expanded")).toBe("true");
        expect(wrapper.find("button.nav__burger").classes()).toContain("is-open");
        expect(wrapper.find("button.nav__burger").attributes("aria-label")).toBe(site.menu.burger.close);
        expect(document.documentElement.classList.contains("menu-open")).toBe(true);
        expect(wrapper.findAll(".nav__menu__list a")).toHaveLength(site.menu.items.length);
    });

    it("attribue un index d’animation à chaque entrée du menu", async () => {
        const { wrapper } = await mountMenu();
        await wrapper.find("button.nav__burger").trigger("click");
        const entries = wrapper.findAll(".nav__menu__list > li");
        expect(entries).toHaveLength(site.menu.items.length + 1);
        expect(entries.at(-1).classes()).toContain("nav__install");
        entries.forEach((entry, index) => {
            expect(entry.element.style.getPropertyValue("--menu-index")).toBe(String(index));
        });
        wrapper.unmount();
    });

    it("marque la page courante (li.active + aria-current)", async () => {
        const { wrapper } = await mountMenu("/a-propos");
        await wrapper.find("button.nav__burger").trigger("click");
        const active = wrapper.find(".nav__menu li.active a");
        expect(active.exists()).toBe(true);
        expect(active.text()).toBe(site.menu.items.find((i) => i.to === "/a-propos").label);
        expect(active.attributes("aria-current")).toBe("page");
    });

    it("clic sur un lien ferme le menu (v-if) et rend la page scrollable", async () => {
        const { wrapper } = await mountMenu();
        await wrapper.find("button.nav__burger").trigger("click");
        expect(wrapper.find(".nav__menu").exists()).toBe(true);
        await wrapper.findAll(".nav__menu a")[1].trigger("click");
        expect(wrapper.find(".nav__menu").exists()).toBe(false);
        expect(document.documentElement.classList.contains("menu-open")).toBe(false);
    });

    it("Échap ferme le menu", async () => {
        const { wrapper } = await mountMenu();
        await wrapper.find("button.nav__burger").trigger("click");
        expect(wrapper.find(".nav__menu").exists()).toBe(true);
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        await wrapper.vm.$nextTick();
        expect(wrapper.find(".nav__menu").exists()).toBe(false);
        expect(document.documentElement.classList.contains("menu-open")).toBe(false);
    });

    it("style conservé (CSS) : overlay fixe plein page z-40, liste centrée, police display de « PATRICK NARDI »", () => {
        const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../styles/03-layout.css");
        const css = readFileSync(cssPath, "utf-8");
        /* overlay : fixed inset 0, z-40, centrage, police display */
        expect(css).toMatch(/\.nav__menu\s*\{[^}]*position:\s*fixed[^}]*inset:\s*0[^}]*z-index:\s*40/s);
        expect(css).toMatch(/\.nav__menu\s*\{[^}]*align-items:\s*center[^}]*justify-content:\s*center/s);
        expect(css).toMatch(/\.nav__menu\s*\{[^}]*font-family:\s*var\(--font-display\)/s);
        /* liste centrée en colonne */
        expect(css).toMatch(/\.nav__menu__list\s*\{[^}]*flex-direction:\s*column[^}]*align-items:\s*center/s);
        /* liens en police display, capitales, centrées */
        expect(css).toMatch(/\.nav__menu li a\s*\{[^}]*font-family:\s*inherit[^}]*text-transform:\s*uppercase/s);
        /* cascade d'apparition des entrées */
        expect(css).toMatch(/\.nav__menu__list > li\s*\{[^}]*animation:\s*pop[^}]*var\(--menu-index/s);
        /* transition Vue du overlay */
        expect(css).toMatch(/\.menu-enter-active,\s*\.menu-leave-active\s*\{[^}]*transition:\s*opacity 0\.4s ease, visibility 0\.4s ease/s);
        expect(css).toMatch(/\.menu-enter-from,\s*\.menu-leave-to\s*\{[^}]*opacity:\s*0[^}]*visibility:\s*hidden/s);
        /* burger au-dessus du menu */
        expect(css).toMatch(/\.nav__burger\s*\{[^}]*z-index:\s*50/s);
    });

    it("empilement : page < header(10) < progressbar(30) < menu(40) < burger(50)", () => {
        const cssPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../styles/03-layout.css");
        const css = readFileSync(cssPath, "utf-8");
        const z = (sel) => {
            const m = css.match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{[^}]*?z-index:\\s*(\\d+)", "s"));
            return m ? Number(m[1]) : null;
        };
        expect(z(".site-header")).toBe(10);
        expect(z(".progressbar")).toBe(30);
        expect(z(".nav__menu")).toBe(40);
        expect(z(".nav__burger")).toBe(50);
    });
});
