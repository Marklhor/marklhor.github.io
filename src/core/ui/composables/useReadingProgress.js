import { onMounted, onBeforeUnmount, ref } from "vue";

/* Barre de progression de lecture, toujours visible en haut (fixed).
   Moteur CSS `animation-timeline: scroll()` quand supporté ; sinon fallback
   JS (classe html.js-progressbar + transform scaleX au scroll, throttlé rAF). */
export function useReadingProgress() {
    const bar = ref(null);

    onMounted(() => {
        let supports = false;
        try {
            supports = CSS.supports("animation-timeline: scroll(root)");
        } catch (e) {
            supports = false;
        }

        if (supports || !bar.value) return;

        document.documentElement.classList.add("js-progressbar");
        let ticking = false;

        const update = () => {
            const el = document.documentElement;
            const max = el.scrollHeight - el.clientHeight;
            const ratio = max > 0 ? (window.scrollY || 0) / max : 0;
            bar.value.style.transform = "scaleX(" + Math.min(1, Math.max(0, ratio)) + ")";
            ticking = false;
        };

        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", update);
        update();

        onBeforeUnmount(() => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", update);
        });
    });

    return { bar };
}
