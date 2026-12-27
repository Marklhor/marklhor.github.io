import { describe, it, expect, vi } from "vitest";
import { flushPromises } from "@vue/test-utils";
import router from "../router.js";
import { site } from "../../core/domain/site.content.js";
import { legal } from "../../contexts/legal/domain/legal.content.js";

describe("Navigation des pages PN", () => {
    it("distingue les pages et leurs titres", () => {
        expect(router.resolve("/mon-parcours").meta.title).toBe("Mon parcours");
        expect(router.resolve("/a-propos").meta.title).toBe("À propos");
        expect(router.resolve("/mentions-legales").meta.title).toBe("Mentions légales");
        expect(router.resolve(site.footer.legalLink.to).meta.title).toBe("Mentions légales");
        expect(router.resolve("/cv").meta.title).toBe("CV professionnel");
        expect(site.footer.groups.flatMap(group => group.links).some(link => link.to === "/cv")).toBe(true);
    });
    it("redirige les anciens liens de chapitre en conservant la section", async () => {
        await router.push("/a-propos?section=renault");
        expect(router.currentRoute.value.path).toBe("/mon-parcours");
        expect(router.currentRoute.value.query.section).toBe("renault");
        expect(document.title).toBe("Mon parcours · Patrick Nardi · Marklhor");
    });
    it("conserve l’accès historique au contenu du parcours", async () => {
        const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
        try {
            await router.push("/a-propos?section=contenu");
            await flushPromises();
            expect(scroll).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
        } finally {
            scroll.mockRestore();
        }
        expect(router.currentRoute.value.path).toBe("/a-propos");
        expect(router.currentRoute.value.meta.footerNearEnd).toBe(true);
        expect(document.title).toBe("Mon parcours · Patrick Nardi · Marklhor");
        await router.push("/a-propos");
        expect(router.currentRoute.value.meta.footerNearEnd).toBeUndefined();
        expect(document.title).toBe("À propos · Patrick Nardi · Marklhor");
    });
    it("identifie l’éditeur du portfolio sans consigne de préparation", () => {
        expect(legal.publisherName).toBe("Marklhor");
        expect(legal.publisherText).toContain(site.footer.owner);
        expect(legal.publisherText).toContain(legal.publisherName);
        expect(JSON.stringify(legal)).not.toMatch(/avant publication|à compléter/i);
        expect(legal.hostUrl).toMatch(/^https:\/\//);
    });
});
