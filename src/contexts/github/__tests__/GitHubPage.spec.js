import { mount, flushPromises } from "@vue/test-utils";
import { createMemoryHistory, createRouter } from "vue-router";
import { describe, expect, it } from "vitest";
import GitHubPage from "../ui/views/GitHubPage.vue";
import { catalogue } from "../domain/github.content.js";

async function mountPage(location = "/github") {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: ["/github", "/", "/mon-parcours"].map(path => ({ path, component: GitHubPage })),
    });
    await router.push(location);
    await router.isReady();
    const wrapper = mount(GitHubPage, { global: { plugins: [router] } });
    return { wrapper, router };
}

describe("page des dépôts GitHub", () => {
    it("masque Jeu biomécanique même avec les forks et la recherche", async () => {
        const { wrapper } = await mountPage();
        await wrapper.get("input[type='checkbox']").setValue(true);
        await wrapper.get("input[type='search']").setValue("biomécanique");
        expect(wrapper.find(".github-page__card").exists()).toBe(false);
        expect(catalogue.map(repo => repo.id)).not.toContain("TimmyWeatherhead/jeu-biomecanique");
        wrapper.unmount();
    });

    it("affiche les projets, les comptes et les actions de téléchargement", async () => {
        const { wrapper } = await mountPage();
        expect(wrapper.get("h1").text()).toContain("GitHub");
        const spaces = ["Marklhor", "TimmyWeatherhead"];
        expect(wrapper.findAll(".github-page__spaces a").map(link => link.attributes("href")))
            .toEqual(spaces.map(name => "https://github.com/" + name + "?tab=repositories"));
        expect(wrapper.findAll("select option").map(option => option.attributes("value")))
            .toEqual(["all", ...spaces]);
        expect(wrapper.findAll(".github-page__card")).toHaveLength(Math.min(12, catalogue.filter((repo) => !repo.fork).length));
        expect(wrapper.findAll("a[href$='.zip']").length).toBeGreaterThan(0);
        expect(wrapper.findAll("a[href$='.pdf']").map(link => link.attributes("href")).sort())
            .toEqual(["/rapports/2isa-jalon-1.pdf", "/rapports/2isa-jalon-2.pdf", "/rapports/stage-ntico-2024-v3-1.pdf"]);
        expect(wrapper.text()).not.toContain("Rapport de stage");
        wrapper.unmount();
    });

    it("affiche les jalons 2ISA dans l’ordre chronologique avant et après filtrage", async () => {
        const { wrapper } = await mountPage();
        const titles = () => wrapper.findAll(".github-page__card h2").map(h => h.text());
        const first = titles().findIndex(title => title.includes("Laravel"));
        expect(first).toBeGreaterThanOrEqual(0);
        const expected = [expect.stringMatching(/Laravel.*2023/), expect.stringMatching(/WinForms et API REST.*2024/)];
        expect(titles().slice(first, first + 2)).toEqual(expected);
        await wrapper.get("input[type='search']").setValue("projet fil rouge");
        expect(titles()).toEqual(expected);
        wrapper.unmount();
    });

    it.each([[1, "Laravel"], [2, "WinForms et API REST"]])("associe le rapport du jalon %i à son projet sans retirer le dépôt ni le ZIP", async (jalon, titre) => {
        const { wrapper } = await mountPage();
        const card = wrapper.findAll(".github-page__card").find(item => item.get("h2").text().includes(titre));
        const report = card.get("a.report-link");
        expect(report.attributes("href")).toBe(`/rapports/2isa-jalon-${jalon}.pdf`);
        expect(report.attributes("target")).toBe("_blank");
        expect(report.attributes("download")).toBeUndefined();
        expect(card.get("a[href^='https://github.com/Marklhor/']").attributes("href")).toContain(`Jalon${jalon}_`);
        expect(card.get("a[download]").attributes("href")).toMatch(/\.zip$/);
        wrapper.unmount();
    });

    it("affiche uniquement Marklhor/PhiMotion dans tous les espaces, forks inclus", async () => {
        const { wrapper } = await mountPage();
        await wrapper.get("input[type='checkbox']").setValue(true);
        await wrapper.get("input[type='search']").setValue("PhiMotion");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(1);
        const card = wrapper.get(".github-page__card");
        expect(card.get("h2").text()).toBe("PhiMotion");
        expect(card.text()).toContain("dépôt privé");
        expect(card.findAll("a").map(link => link.attributes("href"))).toEqual(["/", "/mon-parcours"]);
        expect(card.find(".github-page__branch").exists()).toBe(false);
        await wrapper.get("select").setValue("TimmyWeatherhead");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(0);
        wrapper.unmount();
    });

    it("classe Ntico dans Applications et masque Documentation quand ce domaine est vide", async () => {
        const { wrapper } = await mountPage();
        const domains = wrapper.findAll(".github-page__domains button");
        expect(domains.map(b => b.text())).not.toContain("Documentation");
        await domains.find(b => b.text() === "Applications").trigger("click");
        await wrapper.get("input[type='search']").setValue("Ntico");
        expect(wrapper.findAll(".github-page__card")).toHaveLength(1);
        const card = wrapper.get(".github-page__card");
        expect(card.get(".github-page__tags").text()).toBe("Applications");
        expect(card.get("h2").text()).toBe("Application web full-stack · Ntico · 2024");
        expect(card.get("p").text()).toContain("démarche itérative d’amélioration continue");
        expect(card.findAll("a")).toHaveLength(1);
        const report = card.get("a");
        expect(report.text()).toContain("Consulter le rapport anonymisé (PDF)");
        expect(report.attributes("href")).toBe("/rapports/stage-ntico-2024-v3-1.pdf");
        expect(report.attributes("target")).toBe("_blank");
        expect(card.find("[download], button, .github-page__branch").exists()).toBe(false);
        expect(wrapper.find(".github-page__note").exists()).toBe(false);
        wrapper.unmount();
    });

    it("masque les domaines vides et libère la sélection devenue vide", async () => {
        const { wrapper } = await mountPage();
        const domains = () => wrapper.findAll(".github-page__domains button").map(b => b.text());
        expect(domains()).not.toContain("Outils");
        await wrapper.get("input[type='checkbox']").setValue(true);
        expect(domains()).toContain("Outils");
        await wrapper.findAll(".github-page__domains button").find(b => b.text() === "Outils").trigger("click");
        await wrapper.get("input[type='checkbox']").setValue(false);
        expect(domains()).not.toContain("Outils");
        expect(wrapper.get(".github-page__domains [aria-pressed=true]").text()).toBe("Tous les domaines");
        await wrapper.get("select").setValue("Marklhor");
        await wrapper.get("input[type='search']").setValue("PhiMotion");
        expect(domains()).toEqual(["Tous les domaines", "Animation"]);
        await wrapper.get("input[type='search']").setValue("introuvable");
        expect(domains()).toEqual([]);
        wrapper.unmount();
    });

    it("revient au catalogue pour un ancien lien vers une fiche retirée", async () => {
        const { wrapper } = await mountPage("/github?projet=ancien-projet");
        expect(wrapper.find(".github-page__selection").exists()).toBe(false);
        expect(wrapper.find(".github-page__filters").exists()).toBe(true);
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
