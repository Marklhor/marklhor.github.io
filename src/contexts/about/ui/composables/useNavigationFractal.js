import { onBeforeUnmount, onMounted, watch } from "vue";
import { advanceFractalTime, fractalEndMs, fractalFrame } from "./navigationFractalTimeline";

// A single reversible clock owns the SVG presentation, including its opacity.
export function useNavigationFractal(svg, preview) {
    let media, motion, loading, frame = 0, previous = null, time = 0;
    let cubes = [], mounted = false, disposed = false, failed = false;

    function stopFrame() {
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
    }

    function drawStatic() {
        const element = svg.value;
        if (!element) return;
        element.style.setProperty("--fractal-opacity", preview.value ? "1" : "0");
        cubes.forEach(cube => cube.style.removeProperty("transform"));
    }

    function draw() {
        const element = svg.value;
        if (!element) return;
        const { opacity } = fractalFrame(time, 0);
        element.style.setProperty("--fractal-opacity", String(opacity));
        cubes.forEach((cube, index) => {
            const { assembly } = fractalFrame(time, index);
            if (assembly === 0) cube.style.transform = "scale(0)";
            else if (assembly === 1) cube.style.removeProperty("transform");
            else {
                const [, x, y, angle] = motion(index, 1 - assembly, 1, 13);
                cube.style.transform = `translate(${x * 5}px, ${y * 5}px) rotate(${angle * 0.22}rad) scale(${assembly})`;
            }
        });
    }

    function useStatic() {
        stopFrame();
        time = preview.value ? fractalEndMs : 0;
        drawStatic();
    }

    function tick(now) {
        frame = 0;
        if (disposed || document.hidden) { previous = null; return; }
        const elapsed = previous === null ? 0 : Math.min(50, now - previous);
        previous = now;
        time = advanceFractalTime(time, elapsed, preview.value);
        try { draw(); } catch { failed = true; useStatic(); return; }
        if (time !== (preview.value ? fractalEndMs : 0)) wake();
        else previous = null;
    }

    function wake() {
        if (!frame && !disposed && !document.hidden) frame = window.requestAnimationFrame(tick);
    }

    function sync() {
        if (!mounted || disposed) return;
        if (media?.matches || failed || !window.requestAnimationFrame) { useStatic(); return; }
        if (!motion) {
            if (!preview.value || loading) return;
            loading = import("../../../../../vendor/phimotion-course/src/domain.js")
                .then(module => {
                    if (disposed) return;
                    motion = module.explosion;
                    if (typeof motion !== "function") throw new Error("Fractal motion unavailable");
                    cubes = [...(svg.value?.querySelectorAll("g > g") ?? [])];
                    sync();
                })
                .catch(() => {
                    if (disposed) return;
                    failed = true;
                    useStatic();
                });
            return;
        }
        try { draw(); } catch { failed = true; useStatic(); return; }
        if (time !== (preview.value ? fractalEndMs : 0)) wake();
        else stopFrame();
    }

    function onVisibilityChange() {
        stopFrame();
        if (!document.hidden) sync();
    }

    watch(preview, sync, { flush: "post" });
    onMounted(() => {
        mounted = true;
        media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        media?.addEventListener?.("change", sync);
        document.addEventListener("visibilitychange", onVisibilityChange);
        sync();
    });
    onBeforeUnmount(() => {
        disposed = true;
        stopFrame();
        media?.removeEventListener?.("change", sync);
        document.removeEventListener("visibilitychange", onVisibilityChange);
    });
}
