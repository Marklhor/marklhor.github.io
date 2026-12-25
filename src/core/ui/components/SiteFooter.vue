<script setup>
import { RouterLink } from "vue-router";
import { site } from "../../domain";

import { useFooterCube } from "../composables/useFooterCube";

const { markId, mark, wordmark, trail, enter, leave, activate, reset } = useFooterCube();
const year = new Date().getFullYear();
</script>

<template>
    <footer class="site-footer">
        <div class="site-footer__inner">
            <div class="site-footer__signature">
                <div>
                    <p ref="wordmark" class="site-footer__wordmark">{{ site.footer.signature }}</p>
                    <p class="site-footer__description">{{ site.footer.owner }} · {{ site.footer.description }}</p>
                </div>
                <button
                    class="site-footer__cube"
                    type="button"
                    :aria-label="site.footer.animateCube" :title="site.footer.animateCube"
                    @pointerenter="enter"
                    @pointerleave="leave"
                    @pointercancel="reset"
                    @click="activate"
                >
                    <svg ref="mark" class="site-footer__mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
                        <g :id="markId">
                            <path fill="var(--color-accent-soft)" stroke="var(--color-accent-soft)" stroke-width="var(--overlap, 0)" d="M24 3 43 14 24 25 5 14Z" />
                            <path fill="var(--color-accent)" stroke="var(--color-accent)" stroke-width="var(--overlap, 0)" d="M5 14 24 25 24 45 5 34Z" />
                            <path fill="var(--color-accent-2)" stroke="var(--color-accent-2)" stroke-width="var(--overlap, 0)" d="M43 14 24 25 24 45 43 34Z" />
                            <path fill="none" stroke="var(--color-border)" stroke-opacity="var(--joint, 1)" stroke-width="1" stroke-linejoin="round"
                                d="M24 3 43 14 43 34 24 45 5 34 5 14Z M5 14 24 25 43 14 M24 25V45" />
                        </g>
                    </svg>
                    <svg ref="trail" class="site-footer__trail" visibility="hidden" aria-hidden="true" focusable="false">
                        <use v-for="i in 64" :key="i" :href="'#' + markId" />
                    </svg>
                </button>
            </div>

            <nav class="site-footer__navigation" :aria-label="site.footer.navigationLabel">
                <div class="site-footer__index-title" aria-hidden="true">
                    <span>{{ site.footer.indexLabel }}</span>
                    <span>{{ site.footer.indexSignature }}</span>
                </div>
                <section v-for="group in site.footer.groups" :key="group.number" class="site-footer__group">
                    <h2 class="site-footer__heading">
                        <span class="site-footer__number" aria-hidden="true">{{ group.number }}</span>
                        {{ group.title }}
                    </h2>
                    <ul class="site-footer__links">
                        <li v-for="link in group.links" :key="link.label">
                            <RouterLink v-if="link.to" class="site-footer__link" :to="link.to">
                                {{ link.label }}
                            </RouterLink>
                            <a v-else class="site-footer__link" :href="link.href" target="_blank" rel="noopener noreferrer">
                                {{ link.label }} <span class="site-footer__external" aria-hidden="true">↗</span>
                                <span class="visually-hidden">({{ site.footer.newTabLabel }})</span>
                            </a>
                        </li>
                    </ul>
                </section>
            </nav>

            <div class="site-footer__meta">
                <span>© {{ year }} {{ site.footer.owner }} · {{ site.footer.signature }}</span>
                <div class="site-footer__meta-links">
                    <span>{{ site.footer.version }}</span>
                    <RouterLink class="site-footer__link site-footer__legal" :to="site.footer.legalLink.to">
                        {{ site.footer.legalLink.label }}
                    </RouterLink>
                </div>
            </div>
        </div>
    </footer>
</template>

<style scoped>
.site-footer {
    display: block;
    width: 100%;
    min-height: 0;
    padding: 0;
    border: 0;
    background: var(--color-footer);
    color: var(--color-text);
    font: 400 1rem/1.5 var(--font-body);
    letter-spacing: normal;
    text-transform: none;
}

.site-footer::before {
    content: "";
    display: block;
    height: 2px;
    background: linear-gradient(105deg, var(--color-accent), var(--color-accent-soft) 32%, var(--color-accent-2) 78%, var(--color-blue));
}

.site-footer__inner {
    width: min(100%, var(--content-max));
    margin-inline: auto;
    padding: 1.25rem 1rem calc(var(--round-control-size) + 2.75rem + env(safe-area-inset-bottom, 0px));
}

.site-footer__signature {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
}

.site-footer__wordmark {
    margin: 0;
    background: linear-gradient(105deg, var(--color-accent), var(--color-accent-2));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    font: 400 clamp(1.55rem, 4vw, 2.65rem)/1.15 var(--font-display);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    overflow-wrap: anywhere;
}

.site-footer__description {
    margin: 0.3rem 0 0;
    color: var(--color-muted);
    font: 400 0.85rem/1.45 var(--font-body);
}

.site-footer__cube {
    position: relative;
    display: grid;
    place-items: center;
    flex: none;
    width: max(44px, 2.5rem);
    height: max(44px, 2.5rem);
    margin: -2px;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.site-footer__cube:focus-visible {
    outline: 2px solid var(--color-accent-2);
    outline-offset: 3px;
}

.site-footer__trail {
    --overlap: 1.6;
    position: absolute;
    top: 50%;
    left: 50%;
    width: 1px;
    height: 1px;
    overflow: visible;
    pointer-events: none;
}

.site-footer__mark {
    position: relative;
    z-index: 1;
    pointer-events: none;
    flex: none;
    width: 2.5rem;
    height: 2.5rem;
}

.site-footer__navigation {
    display: grid;
    min-width: 0;
}

.site-footer__index-title {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.2rem 1rem;
    padding-bottom: 0.6rem;
    color: var(--color-muted);
    font: 500 0.7rem/1.5 var(--font-code);
    letter-spacing: 0.08em;
    text-transform: uppercase;
}

.site-footer__index-title > :first-child::before {
    content: "/// ";
    color: var(--color-accent);
}

.site-footer__group {
    min-width: 0;
    padding-block: 0.7rem;
    border-top: 1px solid var(--color-border);
}

.site-footer__number {
    flex: none;
    width: 1.6rem;
    color: var(--color-accent);
    font: 500 0.75rem/1.8 var(--font-code);
}

.site-footer__heading {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0 0 0.15rem;
    color: var(--color-text);
    font: 600 0.95rem/1.5 var(--font-body);
}

.site-footer__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1.1rem;
    padding: 0;
    margin: 0 0 0 2.1rem;
    list-style: none;
}

.site-footer__link {
    display: inline-block;
    padding-block: 0.25rem;
    color: var(--color-muted);
    font-size: 0.9rem;
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, var(--color-muted) 35%, transparent);
    text-underline-offset: 0.2em;
    transition: color 160ms ease, text-decoration-color 160ms ease;
}

.site-footer__link:hover,
.site-footer__link:focus-visible {
    color: var(--color-text);
    text-decoration-color: var(--color-accent-2);
}

.site-footer__external {
    color: var(--color-accent-2);
}

.site-footer__meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.25rem 1rem;
    padding-top: 0.65rem;
    border-top: 1px solid var(--color-border);
    color: var(--color-muted);
    font: 400 0.75rem/1.5 var(--font-body);
}

.site-footer__meta-links {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.25rem 0.9rem;
}

.site-footer__legal {
    font-size: inherit;
    padding-block: 0;
}

@media (min-width: 700px) {
    .site-footer__inner {
        padding: 1.5rem var(--gutter) max(1rem, env(safe-area-inset-bottom, 0px));
        padding-inline-end: max(var(--gutter), calc(var(--round-control-size) + 2rem));
    }

    .site-footer__group {
        display: grid;
        grid-template-columns: minmax(12rem, 0.7fr) minmax(0, 1.6fr);
        align-items: baseline;
        gap: 0.5rem;
    }

    .site-footer__heading {
        margin: 0;
    }

    .site-footer__links {
        margin: 0;
    }
}

@media (max-width: 699px) {
    .site-footer__links {
        gap: 0.2rem 0.85rem;
    }

    .site-footer__meta {
        padding-inline-end: calc(var(--round-control-size) + 2rem);
    }
}

@media (pointer: coarse) {
    .site-footer__link {
        display: inline-flex;
        align-items: center;
        min-height: 2.75rem;
    }
}

@media (forced-colors: active) {
    .site-footer__wordmark {
        background: none;
        color: CanvasText;
    }
}

@media (prefers-reduced-motion: reduce) {
    .site-footer__link {
        transition: none;
    }
}
</style>
