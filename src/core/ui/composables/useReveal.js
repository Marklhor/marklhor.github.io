import { onMounted, onBeforeUnmount } from "vue";

/* Révélation au scroll des blocs .reveal (progressive enhancement) :
   sans JS les blocs restent visibles ; avec JS, html.js est posé par main
   (App.vue) et IntersectionObserver ajoute/retire .is-visible à
   l'intersection -> révélation fluide dans les deux sens du scroll. */
export function useReveal(selector = ".reveal") {
    let io = null;

    function refresh() {
        io?.disconnect();
        const els = Array.from(document.querySelectorAll(selector));
        if (!els.length) return;

        if (!("IntersectionObserver" in window)) {
            els.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    entry.target.classList.toggle("is-visible", entry.isIntersecting);
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
        );

        els.forEach((el) => io.observe(el));
    }

    onMounted(refresh);

    onBeforeUnmount(() => {
        if (io) io.disconnect();
    });

    return { refresh };
}
