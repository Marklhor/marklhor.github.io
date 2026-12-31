import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

it("retire les ateliers des liens publics et redirige les anciens favoris", async () => {
    vi.stubEnv("DEV", false);
    const { routes } = await import("../../contexts/method");
    const { site } = await import("../../core/domain");
    const { siteAbout } = await import("../../contexts/site-about/domain/about.content.js");
    for (const route of routes) {
        expect(route.component).toBeUndefined();
        expect(route.redirect).toEqual({ name: "home", query: {}, hash: "" });
    }
    const links = [...site.menu.items, ...site.footer.groups.flatMap(group => group.links),
        ...siteAbout.principles.map(item => item.action)];
    expect(links.some(link => link?.to === "/ma-methode")).toBe(false);
});
