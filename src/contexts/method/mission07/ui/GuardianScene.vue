<script setup>
import { blocks } from "./guardianArt";
import { voiceCopy } from "../domain/screen.content";

const props = defineProps({
    level: Number,
    compact: Boolean,
    victory: Boolean,
    glow: { type: String, default: "glow" }
});
const colors = {
    a: "#ff9a45", c: "#d95218", h: "#344262", t: "#a8c9eb", s: "#6386b1",
    d: "#0b1221", r: props.victory || props.level === 4 ? "#50ffc2" : "#ff552b", x: "#fff5c3"
};
const pixels = blocks.flatMap((row, y) => [...row].flatMap((key, x) => {
    if (!colors[key]) return [];
    const leg = props.victory && y >= 19 && x >= 8 && x <= 14;
    return [{ x: x * 7, y: y * 7, fill: colors[key], part: leg ? (x < 12 ? "leg left" : "leg right") : "" }];
}));
const shift = props.victory ? "translateX(-70px)" : undefined;
const sparks = ["#ff953c", "#76dfff", "#83ffc3"];
</script>

<template>
    <template v-if="!compact">
        <defs><filter :id="glow"><feGaussianBlur stdDeviation="3" /></filter></defs>
        <g fill="#8ecffe">
            <circle v-for="(_,i) in 48" :key="i" :cx="i*113%480" :cy="i*i*13%145" :r="i%3===0 ? 1.2 : .6" />
        </g>
        <g stroke="#518fd0" opacity=".34" fill="none">
            <path v-for="(_,i) in 19" :key="'ray'+i" :d="'M240 118 L'+(i*70-390)+' 210'" />
            <path v-for="(_,i) in 8" :key="'line'+i" :d="'M0 '+(126+i*i*1.6)+'h480'" />
            <circle cx="240" cy="96" r="89" stroke-dasharray="4 7" />
            <circle cx="240" cy="96" r="81" />
        </g>
        <ellipse cx="240" cy="172" rx="74" ry="7" fill="#060d19" :style="{ transform: shift }" />
    </template>
    <g class="float" :style="{ transform: shift }">
        <g transform="translate(159.5 14)">
            <rect v-for="(pixel,i) in pixels" :key="i" :x="pixel.x" :y="pixel.y" :class="pixel.part"
                width="7.1" height="7.1" :fill="pixel.fill" />
        </g>
        <path v-if="!compact" class="pulse" d="M216 60h48M230 121h20" :stroke="colors.r" stroke-width="6" :filter="'url(#'+glow+')'" />
    </g>
    <template v-if="victory">
        <g class="bubble">
            <path d="M265 28H440V36H448V99H440V107H289L247 131L258 98H249V36H265Z" fill="#9affda" stroke="#101c2d" stroke-width="4" />
            <text x="349" y="78" fill="#0c2030" font-family="Consolas,monospace" text-anchor="middle" font-size="32" font-weight="bold">{{ voiceCopy.youWin }}</text>
        </g>
        <text x="348" y="153" text-anchor="middle" fill="#ffb05f" font-size="18" letter-spacing="3" font-family="monospace">★ ★ ★ ★</text>
        <rect v-for="(_,i) in 24" :key="i" class="spark" opacity="0" :x="18+i*127%443" :y="36+i*35%149" width="4" height="6" :fill="sparks[i%3]" />
    </template>
    <template v-else-if="!compact">
        <g v-for="(letter,i) in 'PDCA'" :key="letter" :transform="'translate('+(i===0||i===3?100:380)+' '+(i>=2?124:50)+')'"
            :color="i<level?'#6ee7c0':'#ffa056'" fill="currentColor">
            <path d="M0 -18L16 -11V1Q15 12 0 20Q-15 12 -16 1V-11Z" fill="#101c31" stroke="currentColor" stroke-width="2" />
            <text text-anchor="middle" y="6" font-family="monospace" font-size="17">{{ i < level ? "✓" : letter }}</text>
        </g>
    </template>
</template>
