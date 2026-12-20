<script setup>
import { MarklhorActionButton } from "../../../../core/ui";
import { cv } from "../../domain/cv.content.js";
import CvMotionMark from "../components/CvMotionMark.vue";
</script>

<template>
    <article class="cv-page" aria-labelledby="cv-title">
        <header class="cv-page__header">
            <div class="cv-page__intro">
                <p class="cv-page__eyebrow">CV professionnel</p>
                <h1 id="cv-title">{{ cv.name }}</h1>
                <p class="cv-page__role">{{ cv.role }}</p>
                <p class="cv-page__contact">
                    <span>{{ cv.location }}</span>
                    <a :href="cv.linkedin">{{ cv.linkedinLabel }}</a>
                </p>
                <div class="cv-page__actions">
                    <a class="cv-page__download" :href="cv.pdf" download="Patrick-Nardi-CV.pdf">{{ cv.downloadLabel }}</a>
                    <MarklhorActionButton to="/mon-parcours">Découvrir mon parcours</MarklhorActionButton>
                </div>
            </div>
            <CvMotionMark :data="cv.motion" />
        </header>

        <section class="cv-page__section" aria-labelledby="cv-profile">
            <h2 id="cv-profile">{{ cv.profileTitle }}</h2>
            <p>{{ cv.profile }}</p>
        </section>
        <section class="cv-page__section" aria-labelledby="cv-skills">
            <h2 id="cv-skills">{{ cv.skillsTitle }}</h2>
            <div class="cv-page__skills">
                <article v-for="group in cv.skills" :key="group.title" class="cv-page__skill-group">
                    <h3>{{ group.title }}</h3>
                    <ul class="cv-page__tags">
                        <li v-for="item in group.items" :key="item">{{ item }}</li>
                    </ul>
                </article>
            </div>
        </section>
        <section class="cv-page__section" aria-labelledby="cv-experience">
            <h2 id="cv-experience">{{ cv.experienceTitle }}</h2>
            <div class="cv-page__history">
                <article v-for="job in cv.experiences" :key="job.title" class="cv-page__job">
                    <p class="cv-page__period">{{ job.period }}</p>
                    <h3>{{ job.title }}</h3>
                    <ul>
                        <li v-for="detail in job.details" :key="detail">{{ detail }}</li>
                    </ul>
                </article>
            </div>
        </section>
        <section class="cv-page__section" aria-labelledby="cv-education">
            <h2 id="cv-education">{{ cv.educationTitle }}</h2>
            <div class="cv-page__education">
                <article v-for="item in cv.education" :key="item.period">
                    <p class="cv-page__period">{{ item.period }}</p>
                    <h3>{{ item.title }}</h3>
                </article>
            </div>
        </section>
    </article>
</template>

<style scoped>
.cv-page {
    width: min(100% - 2rem, 64rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 5vw, 4rem);
    color: var(--color-text);
    font: 400 1rem/1.65 var(--font-body);
}
.cv-page__header {
    display: grid;
    gap: 1.5rem;
    align-items: center;
    padding-bottom: 1.75rem;
    border-bottom: 1px solid var(--color-border);
}
.cv-page__intro { min-width: 0; }
.cv-page__eyebrow, .cv-page__period { color: var(--color-muted); }
.cv-page__eyebrow { font-size: 0.9rem; letter-spacing: 0.06em; }
.cv-page :where(h1, h2, h3, p) { margin: 0; }
.cv-page :where(p) { font-size: inherit; font-weight: inherit; }
.cv-page h1 {
    margin-block: 0.35rem 0.6rem;
    font: 400 clamp(1.8rem, 5vw, 3.5rem)/1.2 var(--font-display);
    overflow-wrap: anywhere;
}
.cv-page h1::after {
    content: "";
    display: block;
    width: 5rem;
    height: 2px;
    margin-top: 0.75rem;
    background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
.cv-page__role { font-size: clamp(1.05rem, 2.2vw, 1.45rem); font-weight: 600; }
.cv-page__contact, .cv-page__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.65rem 1rem; }
.cv-page__contact { margin-top: 0.75rem; color: var(--color-muted); }
.cv-page__contact a { color: var(--color-accent-2); overflow-wrap: anywhere; text-underline-offset: 0.2em; }
.cv-page__actions { margin-top: 1.25rem; }
.cv-page__download {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0.45rem 0.9rem;
    border: 1px solid var(--color-accent-2);
    border-radius: 0.75rem;
    color: var(--color-text);
    text-decoration: none;
}
.cv-page__download:hover { background: var(--color-surface); }
.cv-page a:focus-visible { outline: 2px solid var(--color-accent-2); outline-offset: 3px; }
.cv-page__section { margin-top: clamp(1.75rem, 4vw, 3rem); }
.cv-page h2 { margin-bottom: 0.8rem; font-size: clamp(1.25rem, 3vw, 1.75rem); line-height: 1.3; }
.cv-page h3 { font-size: 1.08rem; line-height: 1.4; }
.cv-page__section > p { max-width: 72ch; }
.cv-page__skills, .cv-page__education { display: grid; gap: 0.85rem; }
.cv-page__skill-group, .cv-page__education article {
    padding: 1rem;
    border: 1px solid var(--color-border);
    border-radius: 0.85rem;
    background: var(--color-surface);
}
.cv-page__tags { display: flex; flex-wrap: wrap; gap: 0.4rem; margin: 0.65rem 0 0; padding: 0; list-style: none; }
.cv-page__tags li { padding: 0.15rem 0.6rem; border: 1px solid var(--color-border); border-radius: 2rem; font-size: 0.9rem; }
.cv-page__history { display: grid; gap: 1.25rem; }
.cv-page__job { max-width: 75ch; padding-left: 1rem; border-left: 2px solid var(--color-accent); }
.cv-page__period { font-size: 0.9rem; }
.cv-page__job ul { margin: 0.45rem 0 0; padding-left: 1.3rem; list-style: disc; }
.cv-page__job li::marker { color: var(--color-accent); }
.cv-page__job li + li { margin-top: 0.2rem; }
.cv-page__education h3 { margin-top: 0.3rem; }
@media (min-width: 48rem) {
    .cv-page__header { grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.9fr); }
    .cv-page__skills { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .cv-page__education { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
