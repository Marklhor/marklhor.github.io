import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import HomePage from "../ui/views/HomePage.vue";
import { techIcons, pitch, motionControls } from "../domain/home.content";

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: "/", name: "home", component: { template: "<div/>" } },
        { path: "/mon-parcours", name: "parcours", component: { template: "<div/>" } },
    ],
});

function mountHome() {
    return mount(HomePage, { global: { plugins: [router] } });
}

describe("contexts/home — HomePage", () => {
    it("affiche le h1 Patrick Nardi", () => {
        const wrapper = mountHome();
        expect(wrapper.find("h1").text()).toContain("Patrick Nardi");
    });

    it("n'affiche plus la bulle stage (texte Ntico supprimé)", () => {
        const wrapper = mountHome();
        expect(wrapper.find(".home__stage").exists()).toBe(false);
        expect(wrapper.text()).not.toContain("Ntico");
    });

    it("rend toutes les icônes techno avec un index --i en cascade", () => {
        const wrapper = mountHome();
        expect(wrapper.get(".tech-icons").attributes("aria-label")).toBe(motionControls.label);
        const imgs = wrapper.findAll(".tech-icons__icon");
        expect(imgs).toHaveLength(techIcons.length);
        imgs.forEach((img, i) => {
            expect(img.attributes("style")).toContain("--i: " + i);
        });
    });

    it("conserve le logo LinkedIn sans lien dans les commandes", () => {
        const wrapper = mountHome();
        expect(wrapper.find(".pm-controls a").exists()).toBe(false);
        expect(wrapper.find('.tech-icons img[alt="LinkedIn"]').exists()).toBe(true);
        expect(wrapper.findAll(".tech-icons__box a")).toHaveLength(0);
    });

    it("présente les missions actuelles chez ARCESI", () => {
        const wrapper = mountHome();
        expect(wrapper.find(".home__pitch-text").text()).toBe(pitch);
    });

    it("le CTA mène vers /mon-parcours", () => {
        const wrapper = mountHome();
        const cta = wrapper.find(".home__cta a");
        expect(cta.attributes("href")).toMatch(/mon-parcours$/);
        expect(cta.text()).toContain("parcours");
    });
});
