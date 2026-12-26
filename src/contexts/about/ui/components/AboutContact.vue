<script setup>
import LinkSymbol from "./LinkSymbol.vue";
defineProps({
    data: { type: Object, required: true },
});
</script>

<template>
    <p class="about__contact reveal">
        <a class="link--effect" :href="data.href" target="_blank" rel="noopener noreferrer">
            {{ data.text }} <LinkSymbol />
        </a>
    </p>
</template>
