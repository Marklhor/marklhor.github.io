// Mesurer le flux normal, indépendamment des translations des animations d'entrée.
function layoutTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
}

// Ne jamais décaler les blocs : seul leur affichage initial peut être différé.
function protectFirstScreen(root) {
    const pending = new Set();
    let frame;
    const observer = new ResizeObserver(schedule);

    function measure() {
        if (window.scrollY > 0) return release();
        const viewport = document.documentElement;
        const height = viewport.clientHeight;
        const control = document.querySelector(".theme-toggle");
        const limit = (control?.getBoundingClientRect().top ?? height) - 8;
        const next = new Set();
        if (viewport.scrollHeight > height && getComputedStyle(viewport).overflowY !== "hidden") {
            const rows = new Map();
            for (const block of root.querySelectorAll("[data-keep-whole], [data-keep-rows] > *")) {
                const top = layoutTop(block);
                if (top <= 0 || top >= height || !block.offsetHeight) continue;
                if (!rows.has(top)) rows.set(top, []);
                rows.get(top).push(block);
            }
            for (const [top, row] of rows) {
                const crossesEdge = row.some(block =>
                    top + block.offsetHeight > (block.hasAttribute("data-control-row") ? height : limit));
                if (crossesEdge) row.forEach(block => next.add(block));
            }
        }
        for (const block of pending) {
            if (!next.has(block)) block.removeAttribute("data-first-screen-pending");
        }
        pending.clear();
        for (const block of next) {
            block.setAttribute("data-first-screen-pending", "");
            pending.add(block);
        }
    }

    function schedule() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
    }

    function release() {
        observer.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", schedule);
        window.removeEventListener("scroll", onScroll);
        root.removeEventListener("focusin", release);
        document.fonts?.removeEventListener("loadingdone", schedule);
        for (const block of pending) block.removeAttribute("data-first-screen-pending");
        pending.clear();
    }

    function onScroll() {
        if (window.scrollY > 0) release();
    }

    observer.observe(root);
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", onScroll, { passive: true });
    root.addEventListener("focusin", release);
    document.fonts?.addEventListener("loadingdone", schedule);
    schedule();
    return release;
}

const cleanup = new WeakMap();
export const vFirstScreen = {
    mounted(root) {
        if (typeof ResizeObserver !== "undefined") cleanup.set(root, protectFirstScreen(root));
    },
    beforeUnmount(root) {
        cleanup.get(root)?.();
        cleanup.delete(root);
    },
};
