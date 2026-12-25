import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createRouter, createMemoryHistory } from "vue-router";
import AboutPage from "../ui/views/AboutPage.vue";
import { intro, chapters, timeline, recommendations, courseSite, aboutNavigation } from "../domain/about.content";

const router = createRouter({
    history: createMemoryHistory(),
    routes: [
        { path: "/", name: "home", component: { template: "<div/>" } },
        { path: "/mon-parcours", name: "about", component: { template: "<div/>" } },
    ],
});

function mountAbout() {
    return mount(AboutPage, { global: { plugins: [router] } });
}

describe("contexts/about — AboutPage", () => {
    it("présente un titre de page relié à la section d’introduction", () => {
        const wrapper = mountAbout();
        const introSection = wrapper.find(".about__intro");
        const title = introSection.find("h1");
        expect(title.text()).toBe(intro.title);
        expect(introSection.attributes("aria-labelledby")).toBe(title.attributes("id"));
        expect(introSection.find(".about__lead-intro").text()).toBe(intro.paragraphs[0]);
    });
    it("rend un chapitre par entrée de données", () => {
        const wrapper = mountAbout();
        expect(wrapper.findAll(".about__story .about__chapter")).toHaveLength(chapters.length);
    });

    it("regroupe les deux rapports 2ISA sous la formation CDA, dans l’ordre des jalons", () => {
        const wrapper = mountAbout();
        const chapter = wrapper.get('[aria-labelledby="chapter-reconversion"]');
        const formation = chapter.findAll("p").find(p => p.text().includes("RNCP 31678"));
        const reports = formation.findAll("a.report-link");
        expect(reports.map(a => a.attributes("href"))).toEqual([
            "/rapports/2isa-jalon-1.pdf", "/rapports/2isa-jalon-2.pdf",
        ]);
        expect(reports[0].text()).toContain("Laravel");
        expect(reports[1].text()).toContain("WinForms et API REST");
        wrapper.unmount();
    });

    it("associe le rapport anonymisé au stage chez Ntico dans La reconversion", () => {
        const wrapper = mountAbout();
        const chapter = wrapper.get('[aria-labelledby="chapter-reconversion"]');
        const report = chapter.get('a[href="/rapports/stage-ntico-2024-v3-1.pdf"]');
        expect(report.element.closest("p").textContent).toContain("chez Ntico en 2024");
        expect(report.text()).toContain("Consulter le rapport anonymisé (PDF)");
        expect(report.attributes("target")).toBe("_blank");
        expect(report.attributes("download")).toBeUndefined();
        wrapper.unmount();
    });

    it("rend chaque chapitre avec logo, titre et span de dates", () => {
        const wrapper = mountAbout();
        const first = wrapper.find(".about__chapter");
        expect(first.find(".about__chapter-logo").exists()).toBe(true);
        expect(first.find(".about__chapter-title").text()).toContain(chapters[0].title);
        expect(first.find(".about__chapter-title").text()).toContain(chapters[0].span);
    });

    it("rend les citations (intro + chapitres) dans des blockquote.citation", () => {
        const wrapper = mountAbout();
        const inChapters = chapters.reduce((n, c) => n + c.blocks.filter((b) => b.type === "citation").length, 0);
        const expected = inChapters + intro.citations.length;
        expect(wrapper.findAll(".about__story blockquote.citation, .about__lead blockquote.citation")).toHaveLength(expected);
    });

    it("rend la timeline avec une unité par entrée, en 3 colonnes (rail/dot + texte + image)", () => {
        const wrapper = mountAbout();
        expect(wrapper.findAll(".about__aside .timeline__unit")).toHaveLength(timeline.length);
        expect(wrapper.findAll(".timeline__rail")).toHaveLength(timeline.length);
        expect(wrapper.findAll(".timeline__dot")).toHaveLength(timeline.length);
        expect(wrapper.findAll(".timeline__data")).toHaveLength(timeline.length);
        const withImg = timeline.filter((t) => t.img).length;
        expect(wrapper.findAll(".timeline__img")).toHaveLength(withImg);
    });

    it("conserve la RQTH dans le texte sans la dater dans la frise", () => {
        const wrapper = mountAbout();
        expect(wrapper.findAll(".timeline__data .school").length).toBeGreaterThan(0);
        expect(wrapper.findAll(".timeline__data .entreprise").length).toBeGreaterThan(0);
        expect(wrapper.find(".timeline__data .rqth").exists()).toBe(false);
        expect(wrapper.text()).toContain("RQTH");
    });

    it("marque les blocs .reveal pour la révélation au scroll", () => {
        const wrapper = mountAbout();
        expect(wrapper.findAll(".about .reveal").length).toBeGreaterThan(0);
    });

    it("charge les illustrations du récit à la demande et réserve la place des tuiles décoratives", () => {
        const wrapper = mountAbout();
        const imgs = wrapper.findAll("img:not(.about__fibonacci-stage img)");
        expect(imgs.length).toBeGreaterThan(0);
        imgs.forEach((img) => expect(img.attributes("loading")).toBe("lazy"));
        wrapper.findAll(".about__chapter img").forEach((img) => {
            expect(Number(img.attributes("width"))).toBeGreaterThan(0);
            expect(Number(img.attributes("height"))).toBeGreaterThan(0);
        });
        wrapper.findAll(".about__fibonacci-stage img").forEach((img) => {
            expect(img.attributes("alt")).toBe("");
            expect(img.attributes("width")).toBe("44");
            expect(img.attributes("height")).toBe("44");
        });
    });

    it("affiche le carrousel de recommandations (une carte par item du domaine)", () => {
        const wrapper = mountAbout();
        expect(wrapper.find(".about__reco-title").text()).toBe(recommendations.title);
        expect(wrapper.findAll(".about__reco-card")).toHaveLength(recommendations.items.length);
    });

    it("le lien de contact pointe vers LinkedIn", () => {
        const wrapper = mountAbout();
        const contact = wrapper.find(".about__contact a");
        expect(contact.exists()).toBe(true);
        expect(contact.attributes("href")).toContain("linkedin.com");
    });

    it("pas de « PATRICK NARDI » dans le texte de la page (identité réservée au header)", () => {
        const wrapper = mountAbout();
        expect(wrapper.find(".about__identity").exists()).toBe(false);
        expect(wrapper.find(".about__intro").text()).not.toContain("Patrick Nardi");
    });

    it("monte une seule commande de retour en haut sur la page à propos", async () => {
        const { default: BackToTop } = await import("../../../core/ui/components/BackToTop.vue");
        const wrapper = mountAbout();
        expect(wrapper.findAllComponents(BackToTop)).toHaveLength(1);
    });

    it("présente le site de cours et permet de le rejoindre depuis le sommaire", () => {
        const wrapper = mountAbout();
        const section = wrapper.find(".about__course");
        const entry = aboutNavigation.entries.find((item) => item.id === "cours");
        expect(section.find("h2").text()).toBe(courseSite.title);
        expect(section.find("h2").attributes("id")).toBe(entry.heading);
        expect(section.findAll("p").map((paragraph) => paragraph.text())).toEqual(courseSite.paragraphs);
        expect(section.find("a").attributes("href")).toBe(courseSite.link.href);

    });

    it("le contact est HORS des chapitres, à la fin de .about__story", () => {
        const wrapper = mountAbout();
        expect(wrapper.find(".about__chapter .about__contact").exists()).toBe(false);
        const story = wrapper.find(".about__story");
        const contact = story.find(":scope > .about__contact");
        expect(contact.exists()).toBe(true);
        /* dernier élément de la liste des chapitres */
        const children = story.element.children;
        expect(children[children.length - 1].classList.contains("about__contact")).toBe(true);
    });
});
