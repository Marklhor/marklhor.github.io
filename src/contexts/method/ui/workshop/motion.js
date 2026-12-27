const durationMs = Object.freeze({
    stagger: 55,
    turn: 610,
    orbit: 1220,
    assemble: 2207,
    arrival: 2817,
    total: 3194,
});
import { ref, onBeforeUnmount } from "vue";

const rotations = [
    [0, 0],
    [90, 0],
    [180, 0],
    [-90, 0],
    [0, 90],
    [0, -90],
];
export { rotations };
export function useCubeMotion(stage, solidRef, sign) {
    const face = ref(0);
    let rx = 0,
        ry = 0,
        drag8 = null;

    function reportFace(i) {
        face.value = i;
    }

    function orientCube() {
        solidRef.value.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
    }

    function turnCube(i) {
        stopAnimation();
        i = (i + 6) % 6;
        const [y, x] = rotations[i];
        ry = -y + Math.round((ry + y) / 360) * 360 - 19;
        rx = -x + Math.round((rx + x) / 360) * 360 - 15;
        orientCube();
        reportFace(i);
    }
    const reduced10 = matchMedia("(prefers-reduced-motion: reduce)");
    let sequence10 = [];

    function stopAnimation() {
        sequence10.forEach((a) => a.cancel());
        sequence10 = [];
    }
    const reduced = ref(reduced10.matches);

    function sync() {
        stopAnimation();
        reduced.value = reduced10.matches;
    }
    reduced10.addEventListener("change", sync);
    onBeforeUnmount(() => {
        reduced10.removeEventListener("change", sync);
        stopAnimation();
    });

    function celebrate() {
        stopAnimation();
        if (reduced10.matches) return;
        const solid = solidRef.value,
            radius = Math.min(115, stage.value.clientHeight * 0.37),
            half = solid.clientWidth / 2;
        const play = (el, keyframes, duration, delay = 0) =>
            sequence10.push(
                el.animate(keyframes, {
                    duration,
                    delay,
                    fill: "backwards",
                    easing: "linear",
                }),
            );
        const end = solid.style.transform;
        play(
            solid,
            [
                {
                    transform: "rotateX(0deg) rotateY(0deg)",
                    offset: 0,
                },
                {
                    transform: "rotateX(0deg) rotateY(0deg)",
                    offset: durationMs.orbit / durationMs.total,
                },
                {
                    transform: end,
                    offset: 1,
                },
            ],
            durationMs.total,
        );
        [...solid.children].forEach((el, i) => {
            const [y, x] = rotations[i],
                target = "rotateY(" + y + "deg) rotateX(" + x + "deg) translateZ(" + half + "px) scale(1)";
            const frames = [];
            for (let n = 0; n <= 40; n++) {
                const f = n / 40,
                    t = ((i - 1) * Math.PI) / 3 + (f * Math.PI) / 3;
                frames.push({
                    transform:
                        "translate3d(" +
                        Math.cos(t) * radius +
                        "px," +
                        Math.sin(t) * radius +
                        "px,0px) scale(" +
                        Math.min(0.37, 0.08 + f * 1.25) +
                        ")",
                    offset: (f * durationMs.orbit) / durationMs.arrival,
                    borderRadius: "50%",
                    opacity: Math.min(1, f * 4),
                });
            }
            frames.push(
                {
                    transform:
                        "rotateY(" +
                        y +
                        "deg) rotateX(" +
                        x +
                        "deg) translateZ(" +
                        (half + 18) +
                        "px) scale(.8)",
                    borderRadius: "17%",
                    opacity: 1,
                    offset: durationMs.assemble / durationMs.arrival,
                },
                {
                    transform: target,
                    borderRadius: "6px",
                    opacity: 1,
                    offset: 1,
                },
            );
            play(el, frames, durationMs.arrival, i * durationMs.stagger);
        });
        play(
            sign.value,
            [
                {
                    opacity: 0,
                },
                {
                    opacity: 1,
                },
            ],
            durationMs.turn,
            durationMs.total,
        );
    }
    const keydown = (e) => {
        if (e.key.startsWith("Arrow")) {
            e.preventDefault();
            turnCube(face.value + (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1));
        }
    };
    const pointerdown = (e) => {
        stopAnimation();
        stage.value.setPointerCapture(e.pointerId);
        drag8 = [e.clientX, e.clientY, rx, ry, face.value, e.timeStamp, 0, 0];
        solidRef.value.style.transition = "none";
    };
    const pointermove = (e) => {
        if (!drag8) return;
        const dx = e.clientX - drag8[0],
            dy = e.clientY - drag8[1],
            pole = drag8[4] >= 4 && Math.abs(dx) > Math.abs(dy);
        const prevX = rx,
            prevY = ry;
        rx = drag8[2] - (pole ? dx : dy) * 0.8;
        ry = drag8[3] + (pole ? 0 : dx) * 0.8;
        orientCube();
        const dt = Math.max(8, e.timeStamp - drag8[5]);
        drag8[5] = e.timeStamp;
        drag8[6] = (rx - prevX) / dt;
        drag8[7] = (ry - prevY) / dt;
        locateCubeFace();
    };

    function locateCubeFace() {
        const rad = Math.PI / 180;
        const dots = rotations.map(
            ([y, x]) =>
                Math.cos((ry + y) * rad) * Math.cos(x * rad) * Math.cos(rx * rad) -
                Math.sin(x * rad) * Math.sin(rx * rad),
        );
        reportFace(dots.indexOf(Math.max(...dots)));
    }
    const lostpointercapture = (e) => {
        if (!drag8) return;
        if (e.timeStamp - drag8[5] < 80 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const inertia = (v) => Math.max(-33, Math.min(33, v * 52));
            rx += inertia(drag8[6]);
            ry += inertia(drag8[7]);
            locateCubeFace();
        }
        drag8 = null;
        solidRef.value.style.transition = "";
        requestAnimationFrame(() => {
            if (solidRef.value) turnCube(face.value);
        });
    };
    return {
        face,
        turnCube,
        celebrate,
        stopAnimation,
        reduced,
        keydown,
        pointerdown,
        pointermove,
        lostpointercapture,
    };
}
