<script setup>
import { ActionButton } from "../../../../core/ui";

defineProps({
    data: { type: Object, required: true },
});
</script>

<template>
    <section class="about__course" aria-labelledby="chapter-cours">
        <h2 id="chapter-cours" class="about__course-title" tabindex="-1">{{ data.title }}</h2>
        <div class="about__course-body">
            <p v-for="paragraph in data.paragraphs" :key="paragraph">{{ paragraph }}</p>
        </div>
        <ActionButton class="about__course-link" :href="data.link.href">{{ data.link.label }}</ActionButton>
    </section>
</template>
