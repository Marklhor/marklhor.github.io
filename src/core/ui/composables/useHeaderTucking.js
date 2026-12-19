import { onMounted, onBeforeUnmount, watch } from "vue";

/* Header replié au scroll vers le bas, réapparaît au scroll vers le haut.
   Règles reprises du headerTucking du site B (timmyweatherhead/site-cours) :
   - jamais replié tant que y <= hauteur du header ;
   - mouvements < TREMBLE (6px) : l'état ne change pas ;
   - sinon delta > 0 -> replié, delta < 0 -> visible.
   Désactivé quand `disabled` est true (page d'accueil : le header y est
   invisible et seul le burger flotte, il ne doit jamais partir). */
const TREMBLE = 6;

export function useHeaderTucking(headerRef, disabled) {
    let lastY = 0;
    let ticking = false;
    let active = false;

    function apply() {
        /* ref sur un composant Vue -> $el ; ref sur un élément -> l'élément */
        const header = headerRef.value?.$el || headerRef.value;
        if (!header) return;
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        const delta = y - lastY;
        lastY = y;

        let tucked;
        if (y <= header.offsetHeight) tucked = false;
        else if (Math.abs(delta) >= TREMBLE) tucked = delta > 0;
        else return; /* tremblement : garder l'état courant */

        document.documentElement.classList.toggle("header-tucked", tucked);
    }

    /* jsdom n'a pas toujours requestAnimationFrame : fallback setTimeout */
    const raf = window.requestAnimationFrame
        ? window.requestAnimationFrame.bind(window)
        : (cb) => setTimeout(cb, 16);

    function onScroll() {
        if (!ticking) {
            ticking = true;
            raf(() => {
                apply();
                ticking = false;
            });
        }
    }

    function onResize() {
        lastY = window.scrollY || 0;
    }

    function setActive(value) {
        if (value === active) return;
        active = value;
        if (active) {
            lastY = window.scrollY || 0;
            window.addEventListener("scroll", onScroll, { passive: true });
            window.addEventListener("resize", onResize);
            apply();
        } else {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onResize);
            document.documentElement.classList.remove("header-tucked");
        }
    }

    onMounted(() => {
        /* actif quand NON disabled (disabled = page home, header invisible) */
        watch(() => !(disabled && disabled.value), setActive, { immediate: true });
    });

    onBeforeUnmount(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
    });
}
