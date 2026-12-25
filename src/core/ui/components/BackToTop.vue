<script setup>
/* Bouton « remonter en haut de la page » (visuel + comportement repris du
   site B). Monté uniquement par la page à propos. */
import { useBackToTop } from "../composables/useBackToTop";

import { site } from "../../domain";
import MarklhorActionButton from "./MarklhorActionButton.vue";

const props = defineProps({
    inline: { type: Boolean, default: false },
});

const { showBackToTop, backToTop } = useBackToTop({ trackScroll: !props.inline });
</script>

<template>
    <MarklhorActionButton v-if="inline" :title="site.backToTop.label" class="back-to-top-inline" direction="up" @click="backToTop">
        {{ site.backToTop.text }}
    </MarklhorActionButton>
    <MarklhorActionButton
        v-else-if="showBackToTop"
        class="back-to-top"
        direction="up"
        icon-only
        :aria-label="site.backToTop.label"
        :title="site.backToTop.label"
        @click="backToTop"
    />
</template>
