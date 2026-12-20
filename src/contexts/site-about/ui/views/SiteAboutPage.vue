<script setup>
import { MarklhorActionButton } from "../../../../core/ui";
import { siteAbout } from "../../domain/about.content.js";
import { site } from "../../../../core/domain";
</script>

<template>
    <article class="site-about" aria-labelledby="site-about-title">
        <header class="site-about__header">
            <p class="site-about__signature">{{ site.title }}</p>
            <h1 id="site-about-title">{{ siteAbout.title }}</h1>
            <p class="site-about__lead">{{ siteAbout.introduction }}</p>
            <div class="site-about__actions">
                <MarklhorActionButton to="/mon-parcours">{{ siteAbout.journeyLabel }}</MarklhorActionButton>
                <MarklhorActionButton to="/cv">{{ siteAbout.cvLabel }}</MarklhorActionButton>
            </div>
        </header>
        <section class="site-about__section" aria-labelledby="site-about-purpose">
            <h2 id="site-about-purpose">{{ siteAbout.purpose.title }}</h2>
            <p>{{ siteAbout.purpose.text }}</p>
        </section>
        <section class="site-about__section" aria-labelledby="site-about-signature">
            <h2 id="site-about-signature">{{ siteAbout.signatureInfo.title }}</h2>
            <p>{{ siteAbout.signatureInfo.text }}</p>
        </section>
        <section class="site-about__section" aria-labelledby="site-about-projects">
            <h2 id="site-about-projects">{{ siteAbout.projectsTitle }}</h2>
            <div class="site-about__projects">
                <article v-for="project in siteAbout.projects" :key="project.title" class="site-about__project">
                    <h3>{{ project.title }}</h3>
                    <p>{{ project.text }}</p>
                    <MarklhorActionButton :to="project.to" :href="project.href">{{ project.action }}</MarklhorActionButton>
                </article>
            </div>
        </section>
        <section class="site-about__section" aria-labelledby="site-about-contact">
            <h2 id="site-about-contact">{{ siteAbout.contactTitle }}</h2>
            <MarklhorActionButton :href="siteAbout.contactHref">{{ siteAbout.contactLabel }}</MarklhorActionButton>
        </section>
    </article>
</template>

<style scoped>
.site-about {
    width: min(100% - 2rem, 64rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 5vw, 4rem);
    color: var(--color-text);
    line-height: 1.65;
}
.site-about__header { max-width: 48rem; }
.site-about__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
.site-about__signature {
    color: var(--color-muted);
    font: 400 0.9rem/1.5 var(--font-body);
    letter-spacing: 0.04em;
}
h1 {
    margin: 0.35rem 0 1rem;
    font: 400 clamp(1.8rem, 5vw, 3.4rem)/1.2 var(--font-display);
}
h1::after {
    content: "";
    display: block;
    width: 5rem;
    height: 2px;
    margin-top: 0.7rem;
    background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
.site-about__lead { font-size: clamp(1.05rem, 2vw, 1.3rem); }
.site-about__section {
    margin-top: clamp(1.5rem, 4vw, 3rem);
    padding-top: 1rem;
    border-top: 1px solid var(--color-border);
}
h2, h3 { margin: 0 0 0.5rem; }
p { max-width: 72ch; }
.site-about__projects {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1rem;
}
.site-about__project {
    padding: 1rem;
    border: 1px solid var(--color-border);
    border-radius: 0.75rem;
}
@media (forced-colors: active) {
    h1::after { background: CanvasText; }
}
</style>
