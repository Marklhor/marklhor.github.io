import { ref } from "vue";

/* Thème dark/light : data-theme est posé sur <html> par le script externe de
   index.html (anti-flash) ; ici on ne fait que le switch + la persistance. */
const theme = ref(document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function useTheme() {
    function toggleTheme() {
        theme.value = theme.value === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = theme.value;
        const color = document.querySelector('meta[name="theme-color"]');
        if (color) color.content = theme.value === "light" ? "#faf6ec" : "#14161a";
        try {
            localStorage.setItem("theme", theme.value);
        } catch (e) {
            /* navigation privée : on garde le thème en mémoire */
        }
    }

    return { theme, toggleTheme };
}
