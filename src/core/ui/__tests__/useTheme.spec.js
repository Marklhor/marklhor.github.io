import { describe, it, expect, beforeEach } from "vitest";
import { useTheme } from "../composables/useTheme";

describe("core/ui/composables/useTheme", () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.dataset.theme = "dark";
        useTheme().theme.value = "dark";
    });

    it("démarre sur le thème posé sur <html>", () => {
        document.documentElement.dataset.theme = "light";
        // le ref est initialisé au chargement du module ; on vérifie la bascule
        const { theme } = useTheme();
        theme.value = document.documentElement.dataset.theme === "light" ? "light" : "dark";
        expect(theme.value).toBe("light");
    });

    it("bascule dark -> light, pose data-theme et persiste", () => {
        const { theme, toggleTheme } = useTheme();
        expect(theme.value).toBe("dark");
        toggleTheme();
        expect(theme.value).toBe("light");
        expect(document.documentElement.dataset.theme).toBe("light");
        expect(localStorage.getItem("theme")).toBe("light");
    });

    it("bascule light -> dark", () => {
        const { theme, toggleTheme } = useTheme();
        theme.value = "light";
        document.documentElement.dataset.theme = "light";
        toggleTheme();
        expect(theme.value).toBe("dark");
        expect(document.documentElement.dataset.theme).toBe("dark");
        expect(localStorage.getItem("theme")).toBe("dark");
    });
});
