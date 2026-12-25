import { mount, flushPromises } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";
import GitHubPage from "../ui/views/GitHubPage.vue";
import { repositories } from "../domain/github.content.js";

async function mountPage(location = "/github") {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/github", component: GitHubPage }],
    });
    await router.push(location);
    await router.isReady();
    const wrapper = mount(GitHubPage, { global: { plugins: [router] } });
    return { wrapper, router };
}

describe("page des dépôts GitHub", () => {
    it("affiche les projets, les comptes et les actions de téléchargement", async () => {
        const { wrapper } = await mountPage();
        expect(wrapper.get("h1").text()).toContain("GitHub");
        expect(wrapper.findAll(".github-page__spaces a")).toHaveLength(3);
        expect(wrapper.findAll(".github-page__card")).toHaveLength(Math.min(12, repositories.filter((repo) => !repo.fork).length));
        expect(wrapper.findAll("a[href$='.zip']").length).toBeGreaterThan(0);
        expect(wrapper.findAll("a[href$='.pdf']")).toHaveLength(1);
        wrapper.unmount();
    });

    it("affiche uniquement Marklhor/PhiMotion dans tous les espaces, forks inclus", async () => {
        const { wrapper } = await mountPage();
        await wrapper.get("input[type='checkbox']").setValue(true);
        await wrapper.get("input[type='search']").setValue("PhiMotion");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(1);
        const card = wrapper.get(".github-page__card");
        expect(card.get("h2").text()).toBe("PhiMotion");
        expect(card.find("a[href='https://github.com/Marklhor/PhiMotion']").exists()).toBe(true);
        await wrapper.get("select").setValue("TimmyWeatherhead");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(0);
        wrapper.unmount();
    });

    it("combine les filtres et permet de les effacer", async () => {
        const { wrapper } = await mountPage();
        const animation = wrapper.findAll("button").find((button) => button.text() === "Animation");
        await animation.trigger("click");
        await wrapper.get("select").setValue("Marklhor");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(1);
        expect(wrapper.get(".github-page__card h2").text()).toBe("PhiMotion");
        await wrapper.get("input[type='search']").setValue("introuvable");
        expect(wrapper.find(".github-page__empty").exists()).toBe(true);
        await wrapper.get(".github-page__reset").trigger("click");
        expect(wrapper.findAll(".github-page__card").length).toBeGreaterThan(1);
        await wrapper.get("input[type='checkbox']").setValue(true);
        expect(wrapper.get("input[type='checkbox']").element.checked).toBe(true);
        wrapper.unmount();
    });

    it("résout un lien vers un projet et revient au catalogue", async () => {
        const { wrapper, router } = await mountPage({ path: "/github", query: { projet: "Marklhor/PhiMotion" } });
        expect(wrapper.findAll(".github-page__card")).toHaveLength(1);
        expect(wrapper.get(".github-page__card h2").text()).toBe("PhiMotion");
        await wrapper.get(".github-page__selection button").trigger("click");
        await flushPromises();
        expect(router.currentRoute.value.query.projet).toBeUndefined();
        expect(wrapper.find(".github-page__filters").exists()).toBe(true);
        wrapper.unmount();
    });
});
