<script setup>
import { onMounted, ref } from "vue";
import { defineNewsSheet } from "nouveautes";
import { news } from "../../domain/news.content";

defineProps({ paused: Boolean });
const sheet = ref(null);

function linkTo({ id, type }) {
    const item = news.items.find(entry => entry.id === id && entry.type === type);
    return item ? "/#" + item.path : undefined;
}

onMounted(() => {
    defineNewsSheet();
    sheet.value.start({
        shown: __NEWS_VERSION__,
        publicationUrl: "/version.json",
        storageKeys: {
            seen: "marklhor.nouveautes.vue",
            requested: "marklhor.nouveautes.demandee",
        },
        types: news.types,
        words: news.words,
        linkTo,
    });
});
</script>

<template>
    <news-sheet ref="sheet" :paused.attr="paused ? '' : null" />
</template>

<style scoped>
news-sheet {
    --news-surface: var(--color-surface);
    --news-text: var(--color-text);
    --news-border: var(--color-border);
    --news-muted: var(--color-muted);
    --news-accent: var(--color-accent-2);
    --news-added: var(--color-green);
    --news-app: var(--color-accent);
    --news-button: var(--color-accent-2);
    --news-button-text: var(--color-background);
    --news-button-radius: var(--radius);
    --news-font: var(--font-body);
    --news-title-font: var(--font-display);
    --news-layer: 60;
}
</style>
