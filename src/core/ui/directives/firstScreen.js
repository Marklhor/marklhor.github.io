// Mesurer le flux normal, indépendamment des translations des animations d'entrée.
function layoutTop(element) {
    let top = 0;
    for (let node = element; node; node = node.offsetParent) top += node.offsetTop;
    return top;
}

function protectFirstScreen(root) {
    const margins = new Map();
    function restore() {
        for (const [block, margin] of margins) block.style.marginBlockStart = margin;
        margins.clear();
    }

    function measure() {
        restore();
        const height = document.documentElement.clientHeight;
        const control = document.querySelector(".theme-toggle");
        const limit = control ? control.getBoundingClientRect().top - 8 : height - 8;
        const rows = new Map();
        for (const block of root.querySelectorAll("[data-keep-whole], [data-keep-rows] > *")) {
            if (!block.offsetHeight) continue;
            const top = layoutTop(block);
            if (top >= height) continue;
            if (!rows.has(top)) rows.set(top, []);
            rows.get(top).push(block);
        }
        for (const [top, row] of rows) {
            const bottom = top + Math.max(...row.map(block => block.offsetHeight));
            const edge = row.some(block => block.hasAttribute("data-control-row")) ? height : limit;
            if (bottom <= edge || top < 1) continue;
            // Une rangée de grille doit avancer en entier, sans changer ses colonnes.
            const starts = row.map(block => parseFloat(getComputedStyle(block).marginBlockStart) || 0);
            for (const block of row) {
                margins.set(block, block.style.marginBlockStart);
            }
            const shift = distance => row.forEach((block, index) => {
                block.style.marginBlockStart = `${starts[index] + distance}px`;
            });
            const distance = height - top + 8;
            shift(distance);
            // Deux marges verticales adjacentes peuvent fusionner.
            const missing = height + 8 - layoutTop(row[0]);
            if (missing > 0) shift(distance + missing);
            break;
        }
    }

    let frame;
    function schedule() {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener("resize", schedule);
    document.fonts?.addEventListener("loadingdone", schedule);
    schedule();
    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", schedule);
        document.fonts?.removeEventListener("loadingdone", schedule);
        restore();
    };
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
