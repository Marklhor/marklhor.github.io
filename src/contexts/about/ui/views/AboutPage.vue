<script setup>
import { nextTick, watch } from "vue";
import { BackToTop, useMediaQuery, useReveal, vFirstScreen } from "../../../../core/ui";
import AboutNavigation from "../components/AboutNavigation.vue";
import AboutContact from "../components/AboutContact.vue";
import AboutCourseSite from "../components/AboutCourseSite.vue";
import FibonacciMark from "../components/FibonacciMark.vue";
import StoryChapter from "../components/StoryChapter.vue";
import TimelineAside from "../components/TimelineAside.vue";
import RecommendationsCarousel from "../components/RecommendationsCarousel.vue";
import ParcoursFlow from "../components/ParcoursFlow.vue";
import { intro, chapters, timeline, recommendations, contact, courseSite, aboutNavigation, fibonacciIdentity, mergeParcoursByDate } from "../../domain/about.content";
import "../about.css";

/* Révélation au scroll des blocs .reveal de ce contexte. */
const { refresh } = useReveal(".about .reveal, .about__lead > *");
const isSerpentine = useMediaQuery("(min-width: 1200px)");

watch(isSerpentine, async () => {
    // Conserve un repère de lecture lors du changement de présentation.
    const line = window.innerHeight * 0.3;
    const headings = chapters.map((chapter) => document.getElementById("chapter-" + chapter.id));
    const anchor = headings.filter((element) => element && element.getBoundingClientRect().top <= line).at(-1);
    const id = anchor?.id;
    const offset = anchor ? anchor.getBoundingClientRect().top : null;
    const journey = document.querySelector(".about__grid, .about__flow");
    const bounds = journey?.getBoundingClientRect();
    const inJourney = bounds && bounds.top <= line && bounds.bottom >= line;
    await nextTick();
    refresh();
    if (inJourney && id && offset !== null) {
        const replacement = document.getElementById(id);
        if (replacement) window.scrollBy({ top: replacement.getBoundingClientRect().top - offset, behavior: "instant" });
    }
});

/* Flux serpentin (desktop >= 1200px) : parcours fusionné par date. */
const parcoursFlow = mergeParcoursByDate(chapters, timeline);
</script>

<template>
    <div v-first-screen class="about">
        <!-- Introduction -->
        <section class="about__intro" aria-labelledby="about-title">
            <header class="about__intro-header">
                <h1 id="about-title" class="about__intro-title">{{ intro.title }}</h1>
                <FibonacciMark :data="fibonacciIdentity" />
            </header>

            <div data-keep-rows class="about__lead">
                <p class="about__lead-intro">{{ intro.paragraphs[0] }}</p>

                <div class="img-row img-row--grid">
                    <img
                        v-for="img in intro.imagesGrid"
                        :key="img.src"
                        :src="img.src"
                        :alt="img.alt"
                        loading="lazy"
                        decoding="async"
                    >
                </div>

                <p v-for="(p, i) in intro.paragraphs.slice(1, 3)" :key="i">{{ p }}</p>

                <blockquote class="citation"><p>{{ intro.citations[0] }}</p></blockquote>

                <p>{{ intro.paragraphs[3] }}</p>

                <blockquote class="citation"><p>{{ intro.citations[1] }}</p></blockquote>

                <p v-for="(p, i) in intro.paragraphs.slice(4)" :key="'rest-' + i">{{ p }}</p>
            </div>
        </section>

        <AboutNavigation :data="aboutNavigation" />

        <!-- Corps : chapitres + timeline -->
        <div v-if="!isSerpentine" class="about__grid">
            <article class="about__story">
                <h2 class="about__story-title reveal">{{ intro.storyTitle }}</h2>
                <StoryChapter v-for="chapter in chapters" :key="chapter.id" :chapter="chapter" />

                <!-- Contact : hors des chapitres, à la fin de la liste -->
                <AboutContact :data="contact" />
            </article>

            <aside class="about__aside">

                <TimelineAside :items="timeline" />
            </aside>
        </div>

        <!-- Bouton « remonter en haut » (uniquement sur cette page) -->
        <BackToTop />

        <!-- Desktop >= 1200px : timeline + parcours fusionnés en ligne serpentine -->
        <ParcoursFlow v-if="isSerpentine" :items="parcoursFlow" />
        <AboutContact v-if="isSerpentine" :data="contact" class="about__contact--flow" />

        <AboutCourseSite :data="courseSite" />

        <!-- Recommandations : carrousel de cartes retournables -->
        <RecommendationsCarousel :data="recommendations" />

    </div>
</template>
