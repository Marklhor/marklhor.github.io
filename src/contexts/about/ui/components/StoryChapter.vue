<script setup>
import AboutSectionTitle from "./AboutSectionTitle.vue";
import { ReportLink, useTheme } from "../../../../core/ui";
const { theme } = useTheme();
/* Un chapitre du parcours (Renault, Smurfit Kappa, reconversion).
   Les blocs viennent des données du domaine (data/about.content.js). */
defineProps({
    chapter: { type: Object, required: true },
});
</script>

<template>
    <section class="about__chapter reveal" :aria-labelledby="'chapter-' + chapter.id">
        <header class="about__chapter-head">
            <img class="about__chapter-logo" :src="chapter.logo.src"
                :srcset="theme === 'light' ? chapter.logo.lightSrc : undefined"
                :alt="chapter.logo.alt" :width="chapter.logo.width" :height="chapter.logo.height" loading="lazy" decoding="async">
            <AboutSectionTitle class="about__chapter-title" :id="'chapter-' + chapter.id">
                {{ chapter.title }}
                <template #period><span class="about__chapter-period">{{ chapter.span }}</span></template>
            </AboutSectionTitle>
        </header>

        <div class="about__chapter-body">

        <template v-for="(block, i) in chapter.blocks" :key="i">
            <p v-if="block.type === 'p'">
                {{ block.text }}
                <span v-if="block.reports" class="about__chapter-link">
                    <ReportLink v-for="report in block.reports" :key="report.href" :report="report" />
                </span>
            </p>

            <blockquote v-else-if="block.type === 'citation'" class="citation">
                <p>{{ block.text }}</p>
            </blockquote>

            <div v-else-if="block.type === 'images'" class="img-row">
                <img
                    v-for="img in block.items"
                    :key="img.src"
                    :src="img.src"
                    :alt="img.alt"
                    :width="img.width"
                    :height="img.height"
                    :class="{ 'img--gray': img.gray }"
                    loading="lazy"
                    decoding="async"
                >
            </div>
        </template>
        </div>
    </section>
</template>
