import { mount } from "@vue/test-utils";
import { afterEach, expect, it, vi } from "vitest";
import { NewsSheetElement } from "nouveautes";
import { news } from "../../domain/news.content";
import NewsSheet from "../components/NewsSheet.vue";

afterEach(() => vi.restoreAllMocks());

it("démarre une seule feuille et conserve ses réglages pendant une pause", async () => {
    const start = vi.spyOn(NewsSheetElement.prototype, "start").mockImplementation(() => {});
    const wrapper = mount(NewsSheet, { attachTo: document.body, props: { paused: true } });
    try {
        const element = wrapper.get("news-sheet").element;
        expect(element.paused).toBe(true);
        const [options] = start.mock.calls[0];
        expect(options.shown).toBe(__NEWS_VERSION__);
        expect(options.publicationUrl).toBe("/version.json");
        expect(options.types).toEqual(news.types);
        expect(options.storageKeys).toEqual({
            seen: "marklhor.nouveautes.vue",
            requested: "marklhor.nouveautes.demandee",
        });
        for (const item of news.items) {
            expect(options.linkTo({ id: item.id, type: item.type })).toBe("/#" + item.path);
        }
        expect(options.linkTo({ id: "unknown", path: "https://example.org" })).toBeUndefined();
        await wrapper.setProps({ paused: false });
        expect(element.paused).toBe(false);
        await wrapper.setProps({ paused: true });
        expect(element.paused).toBe(true);
        expect(start).toHaveBeenCalledTimes(1);
    } finally {
        wrapper.unmount();
    }
});
