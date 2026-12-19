import { describe, it, expect } from "vitest";
import { site } from "../domain/site.content.js";
import { pageMetadata, metadataTags } from "../domain/pageMetadata.js";

describe("Identité publique de PN", () => {
    it("utilise la même identité dans le titre et les aperçus", () => {
        const home = pageMetadata();
        expect(home.title).toBe("Patrick Nardi · Marklhor");
        expect(home.title).toBe(site.title);
        expect(home.address).toBe("https://marklhor.github.io/");
        expect(pageMetadata("Exemple").title).toBe("Exemple · Patrick Nardi · Marklhor");
        const doc = new DOMParser().parseFromString(metadataTags(home), "text/html");
        expect(doc.title).toBe(home.title);
        expect(doc.querySelector('link[rel="canonical"]').href).toBe(home.address);
        expect(doc.querySelector('meta[property="og:url"]').content).toBe(home.address);
        expect(doc.querySelector('meta[property="og:description"]').content).toBe(home.description);
        expect(doc.querySelector('meta[property="og:image"]').content).toBe(home.address + "partage.png");
        expect(doc.querySelector('meta[name="twitter:card"]').content).toBe("summary_large_image");
    });
    it("échappe les textes de partage", () => {
        const value = 'A & B "</title><script>1</script>';
        const tags = metadataTags({ ...pageMetadata(value), description: value });
        const doc = new DOMParser().parseFromString(tags, "text/html");
        expect(doc.querySelector("script")).toBeNull();
        expect(doc.querySelector('meta[name="description"]').content).toBe(value);
    });
});
