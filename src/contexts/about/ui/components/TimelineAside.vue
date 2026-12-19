<script setup>
import { ref } from "vue";
import { useTimelineProgress } from "../composables/useTimelineProgress";

/* Timeline verticale du parcours (aside de la page à propos).
   La progression de la ligne et l'apparition des contenus sont pilotées
   par le scroll (useTimelineProgress) : --tl-progress + .is-reached. */
defineProps({
    items: { type: Array, required: true },
});

const timelineRef = ref(null);
useTimelineProgress(timelineRef);
</script>

<template>
    <ol ref="timelineRef" class="timeline">
        <li v-for="(item, i) in items" :key="i" class="timeline__unit">
            <!-- col 1 : le dessin (ligne + disque donut) -->
            <span class="timeline__rail" aria-hidden="true"><span class="timeline__dot"></span></span>
            <!-- col 2 : le texte -->
            <div class="timeline__data">
                <p :class="item.type">
                    <a v-if="item.href" class="link--effect" :href="item.href" target="_blank" rel="noopener">
                        {{ item.title }} <span class="link-symbol">&#x1F517;</span>
                    </a>
                    <template v-else>{{ item.title }}</template>
                </p>
                <p v-for="(line, j) in item.lines" :key="j" :class="{ italic: /^\d{4}/.test(line) || /\d{4}-\d{4}/.test(line) }">
                    <a v-if="item.rncpHref && line.includes('RNCP')" class="link--effect" :href="item.rncpHref" target="_blank" rel="noopener">
                        {{ line }} <span class="link-symbol">&#x1F517;</span>
                    </a>
                    <template v-else>{{ line }}</template>
                </p>
            </div>
            <!-- col 3 : l'image (quand présente) -->
            <img v-if="item.img" class="timeline__img" :src="item.img.src" :alt="item.img.alt" loading="lazy" decoding="async">
        </li>
    </ol>
</template>
