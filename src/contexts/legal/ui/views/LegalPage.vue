<script setup>
import { vFirstScreen } from "../../../../core/ui";
import { legal } from "../../domain/legal.content.js";
</script>

<template>
    <article v-first-screen class="legal-page" aria-labelledby="legal-title">
        <h1 id="legal-title">{{ legal.title }}</h1>
        <section data-keep-whole aria-labelledby="legal-publisher">
            <h2 id="legal-publisher">{{ legal.publisherTitle }}</h2>
            <p><strong>{{ legal.publisherName }}</strong></p>
            <p>{{ legal.publisherText }}</p>
        </section>
        <section data-keep-whole aria-labelledby="legal-host">
            <h2 id="legal-host">{{ legal.hostTitle }}</h2>
            <p>{{ legal.hostName }} · {{ legal.hostService }}<br>{{ legal.hostAddress }}</p>
            <p><a :href="legal.hostUrl">{{ legal.hostService }}</a></p>
        </section>
        <section data-keep-whole aria-labelledby="legal-privacy">
            <h2 id="legal-privacy">{{ legal.privacyTitle }}</h2>
            <p>{{ legal.privacyText }}</p>
            <p>{{ legal.privacyNews }}</p>
            <p>{{ legal.privacyHost }} <a :href="legal.hostPrivacyUrl">{{ legal.privacyLabel }}</a></p>
        </section>
        <section data-keep-whole aria-labelledby="legal-rights">
            <h2 id="legal-rights">{{ legal.rightsTitle }}</h2>
            <p>{{ legal.rightsText }}</p>
            <p><strong>{{ legal.motionVersionLabel }}</strong> · {{ legal.motionVersion }}</p>
            <p><a :href="legal.sourceUrl">{{ legal.sourceLabel }}</a></p>
        </section>
        <section data-keep-whole aria-labelledby="legal-fonts">
            <h2 id="legal-fonts">{{ legal.fontsTitle }}</h2>
            <p>{{ legal.fontsText }}</p>
            <ul class="font-credits">
                <li v-for="font in legal.fonts" :key="font.name" data-keep-whole>
                    <a :href="font.url"><strong>{{ font.name }}</strong> · {{ font.license }}</a>
                    <br>{{ font.credit }}
                </li>
            </ul>
        </section>
    </article>
</template>

<style scoped>
.legal-page {
    width: min(100% - 2rem, 48rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 5vw, 4rem) 7rem;
    color: var(--color-text);
    line-height: 1.7;
}
h1 { font: 400 clamp(1.8rem, 5vw, 3.2rem)/1.2 var(--font-display); }
section { margin-top: 1.75rem; border-top: 1px solid var(--color-border); }
h2 { font-size: 1.25rem; }
a { text-underline-offset: 0.2em; }
.font-credits { padding-inline-start: 1.25rem; overflow-wrap: anywhere; }
.font-credits li + li { margin-top: .75rem; }
</style>
