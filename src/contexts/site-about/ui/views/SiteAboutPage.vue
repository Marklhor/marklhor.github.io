<script setup>
import { MarklhorActionButton, vFirstScreen } from "../../../../core/ui";
import { siteAbout } from "../../domain/about.content.js";
</script>

<template>
    <article v-first-screen class="site-about" aria-labelledby="site-about-title">
        <header class="site-about__header">
            <h1 id="site-about-title">{{ siteAbout.title }}</h1>
            <p data-keep-whole class="site-about__lead">{{ siteAbout.introduction }}</p>
        </header>

        <div data-keep-rows class="site-about__principles">
            <section v-for="principle in siteAbout.principles" :key="principle.id"
                class="site-about__principle" :aria-labelledby="'about-' + principle.id">
                <h2 :id="'about-' + principle.id">
                    <img :src="'/assets/img/pn-' + principle.image + '.svg'" width="64" height="64" alt="">
                    {{ principle.title }}
                </h2>
                <p>{{ principle.text }}</p>
                <MarklhorActionButton v-if="principle.action" :to="principle.action.to" :title="principle.action.label">
                    {{ principle.action.label }}
                </MarklhorActionButton>
            </section>
        </div>

        <section data-keep-whole class="site-about__signature" aria-labelledby="site-about-signature">
            <h2 id="site-about-signature">{{ siteAbout.signatureInfo.title }}</h2>
            <p>{{ siteAbout.signatureInfo.text }}</p>
        </section>

        <div data-keep-whole class="site-about__actions">
            <MarklhorActionButton v-for="action in siteAbout.actions" :key="action.label"
                :to="action.to" :href="action.href" :title="action.label">
                {{ action.label }}
            </MarklhorActionButton>
        </div>
    </article>
</template>

<style scoped>
.site-about {
    display: grid;
    gap: clamp(1.25rem, 3vw, 2rem);
    width: min(100% - 2rem, 66rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 4vw, 3.5rem) 2rem;
    color: var(--color-text);
    overflow-wrap: anywhere;
}
h1, h2, p { margin: 0; }
h1 {
    font: 400 clamp(1.8rem, 5vw, 3.4rem)/1.2 var(--font-display);
}
h1::after {
    content: "";
    display: block;
    width: 5rem;
    height: 2px;
    margin-block: 0.7rem 1rem;
    background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
h2 {
    display: flex;
    align-items: center;
    gap: 1rem;
    font: 600 clamp(1.1rem, 1.8vw, 1.35rem)/1.25 var(--font-body);
    text-wrap: balance;
}
p {
    font: 400 1rem/1.55 var(--font-body);
    text-wrap: pretty;
}
.site-about__lead {
    max-width: 70ch;
    font-size: clamp(1.05rem, 1.8vw, 1.3rem);
}
.site-about__principles {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr));
    gap: 1rem var(--round-control-size);
}
.site-about__principle {
    padding: clamp(1rem, 2vw, 1.5rem);
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
}
.site-about__principle img {
    flex: none;
    width: var(--profile-icon-size);
    height: var(--profile-icon-size);
    object-fit: contain;
}
.site-about__principle p { margin-top: 0.8rem; }
.site-about__signature {
    padding-inline-start: 1.25rem;
    border-inline-start: 2px solid var(--color-accent);
}
.site-about__signature p {
    margin-top: 0.4rem;
    max-width: 72ch;
}
.site-about__actions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: 0.75rem;
}
@media (forced-colors: active) {
    h1::after { background: CanvasText; }
}
</style>
