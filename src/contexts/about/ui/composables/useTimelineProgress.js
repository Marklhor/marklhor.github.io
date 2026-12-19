import { onBeforeUnmount, onMounted } from "vue";

/* La géométrie est mesurée au montage et lors des changements de taille.
   Pendant le défilement, seule la position du conteneur est lue. */
export function useTimelineProgress(rootRef) {
    let cleanup = () => {};

    onMounted(() => {
        const root = rootRef.value;
        if (!root) return;

        const requestFrame = window.requestAnimationFrame
            ? window.requestAnimationFrame.bind(window)
            : (callback) => window.setTimeout(callback, 16);
        const cancelFrame = window.cancelAnimationFrame
            ? window.cancelAnimationFrame.bind(window)
            : window.clearTimeout.bind(window);
        const units = Array.from(root.querySelectorAll(".timeline__unit"));
        let markers = [];
        let firstY = 0;
        let span = 0;
        let frame = null;
        let lastProgress = null;
        let lastEnd = null;

        const update = (rootTop = root.getBoundingClientRect().top) => {
            if (!markers.length) return;
            const pointer = window.innerHeight * 0.7 - rootTop;
            const progress = span > 0 ? Math.min(1, Math.max(0, (pointer - firstY) / span)) : 1;
            const value = progress.toFixed(4);
            if (value !== lastProgress) {
                root.style.setProperty("--tl-progress", value);
                lastProgress = value;
            }
            for (const marker of markers) {
                const reached = marker.y <= pointer;
                if (reached !== marker.reached) {
                    marker.unit.classList.toggle("is-reached", reached);
                    marker.reached = reached;
                }
            }
        };

        const measure = () => {
            const bounds = root.getBoundingClientRect();
            const previous = new Map(markers.map((marker) => [marker.unit, marker.reached]));
            markers = units.flatMap((unit) => {
                const dot = unit.querySelector(".timeline__dot");
                if (!dot) return [];
                const rect = dot.getBoundingClientRect();
                return [{ unit, y: rect.top - bounds.top + rect.height / 2, reached: previous.get(unit) ?? null }];
            });
            if (!markers.length) return;
            firstY = markers[0].y;
            const lastY = markers[markers.length - 1].y;
            span = lastY - firstY;
            const end = `${Math.max(0, bounds.height - lastY)}px`;
            if (end !== lastEnd) {
                root.style.setProperty("--timeline-end", end);
                lastEnd = end;
            }
            update(bounds.top);
        };

        const onScroll = () => {
            if (frame !== null) return;
            frame = requestFrame(() => {
                frame = null;
                update();
            });
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", measure);
        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        observer?.observe(root);
        // Une unité peut changer de taille sans modifier la hauteur totale.
        units.forEach((unit) => observer?.observe(unit));
        measure();

        cleanup = () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", measure);
            if (frame !== null) cancelFrame(frame);
            observer?.disconnect();
        };
    });

    onBeforeUnmount(() => cleanup());
}
