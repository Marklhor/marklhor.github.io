<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { actionButtonGeometry, actionButtonDirectionAngle, actionButtonRotationDelta } from "../actionButtonGeometry.js";

defineOptions({ name: "MarklhorActionButton" });

const props = defineProps({
    to: { type: [String, Object], default: undefined },
    href: { type: String, default: undefined },
    direction: {
        type: String,
        default: "right",
        validator: (value) => ["right", "left", "up", "down"].includes(value),
    },
    symbol: {
        type: String,
        default: "chevron",
        validator: (value) => ["chevron", "pause"].includes(value),
    },
    animated: { type: Boolean, default: true },
    extended: { type: Boolean, default: false },
    endBar: { type: Boolean, default: false },
    iconOnly: { type: Boolean, default: false },
    type: { type: String, default: "button" },
});

const hasEndBar = computed(() => props.symbol === "chevron" && props.endBar);
const innerPath = computed(() => hasEndBar.value
    ? actionButtonGeometry.chevronBeforeBar
    : actionButtonGeometry[props.symbol]);
const rotation = ref(actionButtonDirectionAngle(props.direction));
const turning = ref(false);
// Touch browsers can defer :active until release. Track contact without
// intercepting native clicks, scrolling or pointer capture.
const touching = ref(false);
function trackContact(event) {
    if (event.isPrimary && event.pointerType !== "mouse") {
        touching.value = event.type === "pointerdown";
    }
}
const turnRetractionMs = 140;
const turnRotationMs = 360;
let targetRotation = rotation.value;
let retractTimer;
let rotationTimer;

function clearTurnTimers() {
    clearTimeout(retractTimer);
    clearTimeout(rotationTimer);
}

function finishTurn() {
    clearTurnTimers();
    turning.value = false;
}

watch(() => props.direction, (direction, previous) => {
    targetRotation += actionButtonRotationDelta(previous, direction);
    clearTurnTimers();
    const reducedMotion = typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!props.animated || props.symbol !== "chevron" || reducedMotion || targetRotation === rotation.value) {
        rotation.value = targetRotation;
        finishTurn();
        return;
    }

    // Retract the tip before turning so the extended contour never sweeps sideways.
    turning.value = true;
    retractTimer = setTimeout(() => {
        rotation.value = targetRotation;
        rotationTimer = setTimeout(finishTurn, turnRotationMs + 32);
    }, turnRetractionMs + 20);
});

watch(() => props.animated, animated => {
    if (!animated) {
        rotation.value = targetRotation;
        finishTurn();
    }
});
onBeforeUnmount(clearTurnTimers);
</script>

<template>
    <component
        :is="to ? RouterLink : href ? 'a' : 'button'"
        v-bind="to ? { to, ariaCurrentValue: $attrs['aria-current'] || 'page' } : href ? { href } : { type }"
        class="btn-more" :title="$attrs.title ?? $attrs['aria-label']"
        :class="{ 'btn-more--icon': iconOnly }"
        :data-direction="symbol === 'chevron' ? direction : undefined"
        :data-symbol="symbol"
        :data-extended="extended || undefined"
        :data-touching="touching || undefined"
        :data-animated="animated ? undefined : 'false'"
        @pointerdown="trackContact"
        @pointerup="trackContact"
        @pointercancel="trackContact"
        @lostpointercapture="trackContact"
        @pointerleave="trackContact"
    >
        <span
            class="btn-more__circle"
            aria-hidden="true"
            :data-turning="turning ? 'true' : undefined"
            :style="symbol === 'chevron' ? {
                '--action-direction-angle': `${rotation}deg`,
                '--action-turn-retract-duration': `${turnRetractionMs}ms`,
                '--action-rotation-duration': `${turnRotationMs}ms`,
            } : undefined"
        >
            <svg
                class="btn-more__graphic"
                :viewBox="actionButtonGeometry.viewBox"
                :style="symbol === 'chevron' ? {
                    '--action-contour-rest': actionButtonGeometry.restContourCss,
                    '--action-contour-open': actionButtonGeometry.openContourCss,
                } : undefined"
                focusable="false"
            >
                <path class="btn-more__contour" :d="actionButtonGeometry.restContour" />
                <path
                    v-if="symbol === 'chevron'"
                    class="btn-more__contour-fallback"
                    :d="actionButtonGeometry.openContour"
                />
                <path class="btn-more__arrow" :d="innerPath" />
                <path v-if="hasEndBar" class="btn-more__end-bar" :d="actionButtonGeometry.endBar" />
            </svg>
        </span>
        <span v-if="!iconOnly" class="btn-more__text"><slot /></span>
    </component>
</template>
