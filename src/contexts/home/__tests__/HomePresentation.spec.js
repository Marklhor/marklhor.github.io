import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import HomePage from "../ui/views/HomePage.vue";
import { homePresentation } from "../domain/home-presentation.content";

function mountHome() {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: { template: "<div />" } },
            { path: "/mon-parcours", component: { template: "<div />" } },
        ],
    });
    return mount(HomePage, { global: { plugins: [router] } });
}

describe("présentation de l’accueil", () => {
    it("présente les deux fonctions sans lien dans le sous-titre", () => {
        const wrapper = mountHome();
        const identity = wrapper.get(".home__identity-copy");
        expect(identity.text()).toContain(homePresentation.industryRole);
        expect(identity.text()).toContain(homePresentation.industryRole + " " + homePresentation.industryDetail);
        expect(identity.get(".home__connector-label").text()).toBe(homePresentation.connectorLabel);
        expect(identity.get(".competency-mark").attributes("aria-hidden")).toBe("true");
        expect(identity.findAll(".competency-mark__cube")).toHaveLength(9);
        expect(identity.text()).toContain(homePresentation.developmentRole);
        expect(identity.text()).toContain(homePresentation.developmentDetail);
        expect(wrapper.get(".home__identity").findAll("a")).toHaveLength(0);
        expect(wrapper.get(".home__identity-measure").attributes("aria-hidden")).toBe("true");
        wrapper.unmount();
    });

    it("conserve la scène entre l’identité et la présentation", () => {
        const wrapper = mountHome();
        const stage = wrapper.get(".skills-stage").element;
        expect(stage.parentElement.classList.contains("home__article")).toBe(true);
        expect(stage.previousElementSibling.classList.contains("home__identity")).toBe(true);
        expect(stage.nextElementSibling.classList.contains("home__pitch")).toBe(true);
        const eyebrow = wrapper.get(".home__eyebrow");
        expect(eyebrow.text()).toBe(homePresentation.eyebrow);
        expect(eyebrow.element.parentElement.classList.contains("identity__subtitle")).toBe(true);
        expect(wrapper.get(".home__cta a").attributes("href")).toMatch(/mon-parcours$/);
        wrapper.unmount();
    });
});