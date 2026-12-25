<script setup>
import { MarklhorActionButton, ReportLink } from "../../../../core/ui";
import { siteAbout } from "../../domain/about.content.js";
</script>

<template>
    <article class="site-about" aria-labelledby="site-about-title">
        <header class="site-about__header">
            <h1 id="site-about-title">{{ siteAbout.title }}</h1>
            <p class="site-about__lead">{{ siteAbout.introduction }}</p>
            <ol class="site-about__steps" aria-label="Les étapes de mon parcours">
                <li v-for="step in siteAbout.steps" :key="step.period">
                    <span class="site-about__illustration" aria-hidden="true">
                        <img v-for="theme in ['dark', 'light']" :key="theme" :class="'art-' + theme"
                            :src="'/assets/img/pn-' + step.image + (theme === 'light' ? '-light' : '') + '.svg'"
                            width="64" height="64" alt="">
                    </span>
                    <div>
                        <h2>{{ step.title }} <span>{{ step.period }}</span></h2>
                        <p class="site-about__detail">{{ step.text }}</p>
                        <p class="site-about__summary">{{ step.summary }}</p>
                    </div>
                </li>
            </ol>
            <div class="site-about__actions">
                <MarklhorActionButton to="/mon-parcours" :title="siteAbout.journeyLabel">{{ siteAbout.journeyLabel }}</MarklhorActionButton>
            </div>
        </header>
        <section class="site-about__section" aria-labelledby="site-about-projects">
            <h2 id="site-about-projects">{{ siteAbout.projectsTitle }}</h2>
            <div class="site-about__projects">
                <article v-for="project in siteAbout.projects" :key="project.title" class="site-about__project">
                    <h3>{{ project.title }}</h3>
                    <p>{{ project.text }}</p>
                    <div v-if="project.reports" class="site-about__reports">
                        <ReportLink v-for="report in project.reports" :key="report.href" :report="report" />
                    </div>
                    <MarklhorActionButton v-else :to="project.to" :href="project.href" :title="project.action">{{ project.action }}</MarklhorActionButton>
                </article>
            </div>
            <MarklhorActionButton to="/github" :title="siteAbout.catalogueLabel">{{ siteAbout.catalogueLabel }}</MarklhorActionButton>
        </section>
        <section class="site-about__section" aria-labelledby="site-about-signature">
            <h2 id="site-about-signature">{{ siteAbout.signatureInfo.title }}</h2>
            <p>{{ siteAbout.signatureInfo.text }}</p>
        </section>
        <section class="site-about__section" aria-labelledby="site-about-contact">
            <h2 id="site-about-contact">{{ siteAbout.contactTitle }}</h2>
            <div class="site-about__actions">
                <MarklhorActionButton :href="siteAbout.contactHref" :title="siteAbout.contactLabel">{{ siteAbout.contactLabel }}</MarklhorActionButton>
                <MarklhorActionButton to="/cv" :title="siteAbout.cvLabel">{{ siteAbout.cvLabel }}</MarklhorActionButton>
            </div>
        </section>
    </article>
</template>

<style scoped>
.site-about {
    width: min(100% - 2rem, 64rem);
    margin-inline: auto;
    padding-bottom: 6rem;
    color: var(--color-text);
    font: 400 1rem/1.5 var(--font-body);
    overflow-wrap: anywhere;
}
.site-about__header {
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: calc(100svh - 4rem);
    padding-block: clamp(1rem, 3svh, 2rem) 5rem;
    gap: clamp(1rem, 3svh, 2rem);
}
.site-about__actions { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
h1 {
    margin: 0;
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
.site-about__lead { font-size: clamp(1rem, 2vw, 1.35rem); text-wrap: pretty; }
.site-about__steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 0;
    padding: 0;
    list-style: none;
    border: 1px solid var(--color-border);
    border-radius: 0.9rem;
    background: var(--color-surface);
}
.site-about__steps li {
    display: grid;
    align-content: start;
    gap: 0.85rem;
    padding: clamp(1rem, 2vw, 1.5rem);
}
.site-about__steps li + li { border-inline-start: 1px solid var(--color-border); }
.site-about__steps h2 {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.2rem 0.65rem;
    font-size: 1.1rem;
}
.site-about__steps h2 span {
    font: 500 0.8rem/1.3 monospace;
    color: var(--color-accent);
    white-space: nowrap;
}
.site-about__summary { display: none; }
.site-about__illustration { width: var(--profile-icon-size); }
.site-about__illustration img { display: block; width: 100%; height: auto; }
:global(html[data-theme="light"] .site-about__illustration .art-dark),
:global(html:not([data-theme="light"]) .site-about__illustration .art-light) { display: none; }
.site-about__reports { display: grid; gap: 0.6rem; width: min(100%, 20rem); }
.site-about__section {
    margin-top: clamp(1.5rem, 4vw, 3rem);
    padding-top: 1rem;
    border-top: 1px solid var(--color-border);
}
h2, h3 { margin: 0 0 0.5rem; }
p { margin: 0; max-width: 72ch; }
.site-about__projects {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: 1rem;
    margin-block: 1rem;
}
.site-about__project {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--color-border);
    border-radius: 0.75rem;
}
.site-about__project p { margin-bottom: auto; }
@media (max-width: 47rem) {
    .site-about__header { gap: clamp(0.7rem, 2svh, 1.25rem); }
    .site-about__steps { grid-template-columns: 1fr; }
    .site-about__steps li { grid-template-columns: auto 1fr; align-items: center; padding: 0.85rem; }
    .site-about__steps li + li { border-inline-start: none; border-top: 1px solid var(--color-border); }
    .site-about__steps h2 { font-size: 1rem; margin-bottom: 0.2rem; }
    .site-about__steps p { font-size: 0.94rem; line-height: 1.4; }
}
@media (max-height: 740px) {
    .site-about__header { gap: 0.65rem; padding-top: 0.7rem; }
    h1 { font-size: 1.75rem; }
    h1::after { margin-top: 0.35rem; }
    .site-about__lead { font-size: 1rem; line-height: 1.35; }
    .site-about__steps li { gap: 0.55rem; padding: 0.6rem; }
    .site-about__steps h2 { margin: 0; font-size: 0.96rem; }
    .site-about__steps p { font-size: 0.9rem; line-height: 1.32; }
}
@media (max-height: 660px) and (max-width: 47rem), (max-height: 780px) and (max-width: 22rem), (max-height: 520px) {
    .site-about__detail { display: none; }
    .site-about__summary { display: block; }
    .site-about__steps h2 { font-size: 0.9rem; gap: 0.35rem; }
    .site-about__steps h2 span { font-size: 0.75rem; }
    .site-about__steps li { padding: 0.45rem; }
    .site-about__header { gap: 0.5rem; padding-top: 0.5rem; }
    .site-about__lead { font-size: 0.94rem; }
}
@media (max-height: 520px) and (min-width: 33rem) {
    .site-about__header {
        display: grid;
        grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
        align-content: center;
        column-gap: 1rem;
    }
    .site-about__steps { grid-column: 2; grid-row: 1 / 4; grid-template-columns: 1fr; }
    .site-about__steps li { grid-template-columns: auto 1fr; align-items: center; padding: 0.3rem; }
    .site-about__steps li + li { border-inline-start: none; border-top: 1px solid var(--color-border); }
    .site-about__steps p { font-size: 0.875rem; line-height: 1.2; }
    h1 { font-size: 1.4rem; }
}
@media (max-height: 350px) and (min-width: 33rem) {
    .site-about__header { gap: 0.25rem 0.75rem; padding-block: 0.25rem 4.5rem; }
    .site-about__lead { font-size: 0.9rem; line-height: 1.25; }
    .site-about__steps li { padding-block: 0.15rem; }
    h1::after { display: none; }
}
@media (forced-colors: active) {
    h1::after { background: CanvasText; }
}
</style>
