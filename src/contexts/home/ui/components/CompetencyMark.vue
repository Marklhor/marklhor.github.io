<script setup>
// Two diagonals of a five-by-five grid share the center cube.
const cubes = Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 5 }, (_, column) => ({
        row,
        column,
        color: row === 2 && column === 2 ? "mixed" : row === column ? "orange" : "blue",
    })).filter(({ row, column }) => row === column || row + column === 4)
).flat();
</script>

<template>
    <span class="competency-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" focusable="false">
            <g
                v-for="cube in cubes"
                :key="cube.row + '-' + cube.column"
                :transform="`translate(${2 + cube.column * 9} ${2 + cube.row * 9})`"
            >
                <g
                    :class="['competency-mark__cube', 'competency-mark__cube--' + cube.color]"
                    :style="{ '--cube-delay': `${-(cube.row * 0.55 + cube.column * 0.2)}s` }"
                >
                    <path class="competency-mark__top" d="M0 2.2 4.2 0 8.4 2.2 4.2 4.5Z" />
                    <path class="competency-mark__left" d="M0 2.2 4.2 4.5 4.2 8.5 0 6.2Z" />
                    <path class="competency-mark__right" d="M4.2 4.5 8.4 2.2 8.4 6.2 4.2 8.5Z" />
                </g>
            </g>
        </svg>
    </span>
</template>

<style scoped>
.competency-mark {
    display: inline-block;
    width: 1.55em;
    height: 1.25em;
    vertical-align: -0.24em;
    line-height: 0;
    pointer-events: none;
}

.competency-mark svg {
    display: block;
    width: 100%;
    height: 100%;
}

.competency-mark__cube {
    transform-box: fill-box;
    transform-origin: center;
    animation: competency-cube-float 4.8s ease-in-out var(--cube-delay) infinite;
}

.competency-mark__cube--orange,
.competency-mark__cube--mixed {
    --cube-color: var(--color-accent);
}

.competency-mark__cube--blue {
    --cube-color: var(--color-accent-2);
}

.competency-mark__top {
    fill: var(--cube-color);
    fill: color-mix(in srgb, var(--cube-color) 75%, white);
}

.competency-mark__left {
    fill: var(--cube-color);
}

.competency-mark__right {
    fill: var(--cube-color);
    fill: color-mix(in srgb, var(--cube-color) 65%, #151820);
}

.competency-mark__cube--mixed .competency-mark__right {
    fill: var(--color-accent-2);
}

@keyframes competency-cube-float {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-1.3px) rotate(3deg); }
}

@media (prefers-reduced-motion: reduce) {
    .competency-mark__cube {
        animation: none;
    }
}
</style>
