import { onBeforeUnmount, onMounted, ref } from "vue";

/* ==========================================================================
   Bouton « remonter en haut de la page », repris du site B (CoursePage.vue) :
   - caché tant qu'on n'a pas scrollé d'un écran (scrollY <= innerHeight) ;
   - affiché au-delà d'un écran de lecture, quelle que soit la direction du scroll ;
   - au clic : retour en haut en douceur (smooth), immédiat si
     prefers-reduced-motion, puis focus sur #contenu pour un lecteur clavier.
   ========================================================================== */
export function useBackToTop({ trackScroll = true } = {}) {
    const showBackToTop = ref(false);
    function followScrollDepth() {
        showBackToTop.value = window.scrollY > window.innerHeight;
    }

    onMounted(() => {
        if (!trackScroll) return;
        followScrollDepth();
        window.addEventListener("scroll", followScrollDepth, { passive: true });
        window.addEventListener("resize", followScrollDepth);
    });

    onBeforeUnmount(() => {
        if (!trackScroll) return;
        window.removeEventListener("scroll", followScrollDepth);
        window.removeEventListener("resize", followScrollDepth);
    });

    function backToTop() {
        const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        /* Un lecteur clavier repart d'en haut, pas du bas de la page. */
        document.getElementById("contenu")?.focus({ preventScroll: true });
    }

    return { showBackToTop, backToTop };
}
