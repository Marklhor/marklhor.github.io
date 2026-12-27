<script setup>
import { methodPageCopy as copy } from "../../domain/interface.content";
import { ref } from "vue";
import { BackToTop, vFirstScreen } from "../../../../core/ui";
import MethodWorkshop from "../components/MethodWorkshop.vue";

defineProps({ demo: Boolean });
const session = ref(0);
</script>

<template>
    <article v-first-screen class="method-page" aria-labelledby="method-title">
        <h1 id="method-title">{{ copy.title }}</h1>
        <p data-keep-whole>{{ copy.description }}</p>
        <MethodWorkshop :key="demo + '-' + session" :demo="demo" @restart="session++" />
        <BackToTop />
    </article>
</template>

<style scoped>
.method-page {
    width: min(100% - 2rem, 75rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 4vw, 3.5rem) 8rem;
    color: var(--color-text);
}
h1 {
    margin: 0;
    font: 400 clamp(1.6rem, 4vw, 3.4rem) / 1.2 var(--font-display);
    text-wrap: balance;
    overflow-wrap: anywhere;
}
h1::after {
    content: "";
    display: block;
    width: 5rem;
    height: 2px;
    margin-block: 0.7rem 1rem;
    background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
p {
    max-width: 72ch;
    font: 400 1.05rem/1.55 var(--font-body);
}
</style>
