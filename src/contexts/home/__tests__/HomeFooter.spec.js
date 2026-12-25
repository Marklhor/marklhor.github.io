import { afterEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { FooterDrawer } from "../../../core/ui";
import { homeFooterLayout } from "../ui/homeFooterLayout";

let wrapper;

function mountFooter(props = { layout: homeFooterLayout }) {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: "/", component: { template: "<div />" } },
            { path: "/a-propos", component: { template: "<div />" } },
        ],
    });
    return mount(FooterDrawer, { props, attachTo: document.body, global: { plugins: [router] } });
}

function sendPointer(target, type, pointerType = "mouse") {
    const event = new MouseEvent(type, { bubbles: type === "pointerdown" });
    Object.defineProperty(event, "pointerType", { value: pointerType });
    target.dispatchEvent(event);
}

afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
    vi.restoreAllMocks();
});

describe("volet de pied de page partagé", () => {
    it.each([
        ["accueil", { layout: homeFooterLayout }],
        ["page intérieure", {}],
        ["Mon parcours", { nearEndOnly: true }],
    ])("%s : attend un appui confirmé avant de fermer au toucher hors du volet", async (_, props) => {
        wrapper = mountFooter(props);
        const toggle = wrapper.get("button");
        await toggle.trigger("click");
        sendPointer(document.body, "pointerdown", "touch");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        document.body.click();
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("préserve le défilement des pages intérieures même avec un long répertoire", async () => {
        wrapper = mountFooter({});
        const footer = wrapper.get(".home-footer");
        const button = wrapper.get("button");
        expect(footer.classes()).not.toContain("home-footer--locked");
        Object.defineProperty(wrapper.get(".site-footer__inner").element, "scrollHeight", { value: 2000 });
        await button.trigger("click");
        await nextTick();
        expect(button.attributes("aria-expanded")).toBe("true");
        expect(footer.classes()).not.toContain("home-footer--flow");
        expect(footer.classes()).not.toContain("home-footer--temporary-scroll");
        await button.trigger("click");
        expect(footer.classes()).not.toContain("home-footer--locked");
    });

    it("s’ouvre au survol de sa commande et se ferme au départ du pointeur", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        const footer = wrapper.get(".home-footer").element;
        expect(toggle.attributes("aria-expanded")).toBe("false");
        sendPointer(toggle.element, "pointerenter");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        sendPointer(toggle.element, "pointermove");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        sendPointer(footer, "pointerleave");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("maintient ouvert le volet sur lequel on clique après le survol", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        const footer = wrapper.get(".home-footer").element;
        sendPointer(toggle.element, "pointermove");
        await nextTick();
        await toggle.trigger("click");
        sendPointer(footer, "pointerleave");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("utilise la commande commune et adapte son orientation", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        expect(toggle.classes()).toContain("btn-more--icon");
        expect(toggle.text()).toBe("");
        expect(toggle.attributes("aria-label")).toBeTruthy();
        expect(wrapper.get(".home-footer").classes()).toContain("home-footer--locked");
        expect(toggle.attributes("data-direction")).toBe("up");
        await toggle.trigger("click");
        expect(wrapper.get(".home-footer").classes()).not.toContain("home-footer--locked");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        expect(toggle.attributes("data-direction")).toBe("up");
        expect(toggle.classes()).toContain("home-footer__toggle--moving");
        wrapper.getComponent({ name: "transition" }).vm.$emit("after-enter");
        await nextTick();
        expect(toggle.attributes("data-direction")).toBe("down");
        expect(toggle.attributes("aria-controls")).toBe("home-footer-content");
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(toggle.classes()).toContain("home-footer__toggle--moving");
        expect(toggle.attributes("data-direction")).toBe("down");
        wrapper.getComponent({ name: "transition" }).vm.$emit("after-leave");
        await nextTick();
        expect(toggle.classes()).not.toContain("home-footer__toggle--moving");
        expect(toggle.attributes("data-direction")).toBe("up");
    });

    it("place le volet ouvert dans le flux quand la zone de vol manque de place", async () => {
        const stage = document.createElement("div");
        stage.className = "skills-stage";
        const icons = document.createElement("div");
        icons.className = "tech-icons";
        icons.style.setProperty("--pm-rise", "60px");
        stage.append(icons);
        document.body.append(stage);
        try {
            stage.getBoundingClientRect = () => ({ bottom: window.innerHeight - 100 });
            wrapper = mountFooter();
            await nextTick();
            expect(wrapper.get(".home-footer").classes()).not.toContain("home-footer--flow");
            await wrapper.get("button").trigger("click");
            expect(wrapper.get(".home-footer").classes()).toContain("home-footer--flow");
            wrapper.unmount();
            wrapper = undefined;

            stage.getBoundingClientRect = () => ({ bottom: window.innerHeight - 500 });
            wrapper = mountFooter();
            await nextTick();
            expect(wrapper.get(".home-footer").classes()).not.toContain("home-footer--flow");
        } finally {
            stage.remove();
        }
    });

    it("laisse défiler le contenu agrandi qui dépasse la fenêtre", async () => {
        const stage = document.createElement("div");
        stage.className = "skills-stage";
        stage.innerHTML = '<div class="tech-icons"></div>';
        stage.getBoundingClientRect = () => ({ top: 0, bottom: 100 });
        const action = document.createElement("div");
        action.className = "home__cta";
        action.innerHTML = '<button class="btn-more"></button>';
        action.firstElementChild.getBoundingClientRect = () => ({
            top: window.innerHeight, bottom: window.innerHeight + 44, left: 0, right: 100,
        });
        document.body.append(stage, action);
        try {
            wrapper = mountFooter();
            await nextTick();
            expect(wrapper.get(".home-footer").classes()).not.toContain("home-footer--locked");
            expect(wrapper.get("button").classes()).toContain("btn-more--icon");
        } finally {
            stage.remove();
            action.remove();
        }
    });

    it("place le répertoire trop haut dans le flux après activation explicite", async () => {
        const stage = document.createElement("div");
        stage.className = "skills-stage";
        stage.innerHTML = '<div class="tech-icons"></div>';
        stage.getBoundingClientRect = () => ({ top: 0, bottom: 100 });
        document.body.append(stage);
        try {
            wrapper = mountFooter();
            const inner = wrapper.get(".site-footer__inner").element;
            Object.defineProperty(inner, "scrollHeight", { configurable: true, value: 2000 });
            const footer = wrapper.get(".home-footer");
            sendPointer(wrapper.get("button").element, "pointermove");
            await new Promise(resolve => setTimeout(resolve, 0));
            expect(wrapper.get("button").attributes("aria-expanded")).toBe("true");
            expect(footer.classes()).not.toContain("home-footer--flow");
            await wrapper.get("button").trigger("click");
            await nextTick();
            expect(wrapper.get("button").attributes("aria-expanded")).toBe("true");
            expect(footer.classes()).toContain("home-footer--flow");
        } finally {
            stage.remove();
        }
    });
    it("ne s’ouvre pas quand le pointeur passe près du bas de l’écran", async () => {
        wrapper = mountFooter();
        window.dispatchEvent(new MouseEvent("pointermove", { clientY: window.innerHeight - 20 }));
        await nextTick();
        expect(wrapper.get("button").attributes("aria-expanded")).toBe("false");
    });

    it("permet l’ouverture au toucher ou au clavier et la fermeture par Échap", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        sendPointer(toggle.element, "pointermove", "touch");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        await toggle.trigger("click");
        expect(toggle.attributes("aria-expanded")).toBe("true");
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(wrapper.get("footer").attributes("aria-hidden")).toBe("true");
    });

    it("ferme un volet ouvert dès la pression de la souris à l’extérieur", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        await toggle.trigger("click");
        sendPointer(window, "pointerdown", "mouse");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
    });

    it("garde le volet ouvert pendant la navigation au clavier et rend le focus à la commande avec Échap", async () => {
        wrapper = mountFooter();
        const toggle = wrapper.get("button");
        const root = wrapper.get(".home-footer").element;
        sendPointer(toggle.element, "pointermove");
        await nextTick();
        wrapper.get("footer a").element.focus();
        sendPointer(root, "pointerleave");
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        await nextTick();
        expect(toggle.attributes("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(toggle.element);
    });

    it("retire les écouteurs au démontage", () => {
        const remove = vi.spyOn(window, "removeEventListener");
        wrapper = mountFooter();
        wrapper.unmount();
        wrapper = undefined;
        expect(remove).toHaveBeenCalledWith("click", expect.any(Function), true);
        for (const event of ["pointerdown", "keydown"]) {
            expect(remove).toHaveBeenCalledWith(event, expect.any(Function));
        }
    });
});
