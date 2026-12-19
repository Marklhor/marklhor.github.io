<script setup>
import { ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { actionButtonGeometry, actionButtonDirectionAngle, actionButtonRotationDelta } from "../actionButtonGeometry.js";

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
    iconOnly: { type: Boolean, default: false },
    type: { type: String, default: "button" },
});

const rotation = ref(actionButtonDirectionAngle(props.direction));
watch(() => props.direction, (direction, previous) => {
    rotation.value += actionButtonRotationDelta(previous, direction);
});
</script>

<template>
    <component
        :is="to ? RouterLink : href ? 'a' : 'button'"
        v-bind="to ? { to, ariaCurrentValue: $attrs['aria-current'] || 'page' } : href ? { href } : { type }"
        class="btn-more"
        :class="{ 'btn-more--icon': iconOnly }"
        :data-direction="symbol === 'chevron' ? direction : undefined"
        :data-symbol="symbol"
        :data-animated="animated ? undefined : 'false'"
    >
        <span class="btn-more__circle" aria-hidden="true" :style="symbol === 'chevron' ? { '--action-direction-angle': `${rotation}deg` } : undefined">
            <svg
                class="btn-more__graphic"
                :viewBox="actionButtonGeometry.viewBox"
                :style="{ '--action-chevron-rest-shift': actionButtonGeometry.restShift }"
                focusable="false"
            >
                <path class="btn-more__outline" :d="actionButtonGeometry.outline" />
                <path class="btn-more__bridge" :d="actionButtonGeometry.bridge" />
                <path class="btn-more__arrow" :d="symbol === 'pause' ? actionButtonGeometry.pause : actionButtonGeometry.chevron" />
            </svg>
        </span>
        <span v-if="!iconOnly" class="btn-more__text"><slot /></span>
    </component>
</template>
