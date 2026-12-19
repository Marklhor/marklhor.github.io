<script setup>
defineProps({
    data: { type: Object, required: true },
});
</script>

<template>
    <p class="about__contact reveal">
        <a class="link--effect" :href="data.href" target="_blank" rel="noopener noreferrer">
            {{ data.text }}<span class="link-symbol" aria-hidden="true">&#x1F517;</span>
        </a>
    </p>
</template>
