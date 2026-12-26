<script setup>
import AboutSectionTitle from "./AboutSectionTitle.vue";
import LinkSymbol from "./LinkSymbol.vue";
import { onBeforeUnmount, ref } from "vue";
import { MarklhorActionButton } from "../../../../core/ui";

const props = defineProps({
    data: { type: Object, required: true },
});

const viewport = ref(null);
const active = ref(0);
const flipped = ref(null);
let pending = null;
let settleTimer;

function initials(name) {
    return name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
}

function toggleFlip(id) {
    flipped.value = flipped.value === id ? null : id;
}

function position(index) {
    const vp = viewport.value;
    const card = vp?.querySelectorAll(".about__reco-card")[index];
    if (!vp || !card) return 0;
    const offset = card.getBoundingClientRect().left - vp.getBoundingClientRect().left + vp.scrollLeft;
    return Math.max(0, Math.min(offset - 8, vp.scrollWidth - vp.clientWidth));
}

function cancelPending() {
    pending = null;
    clearTimeout(settleTimer);
}

function goTo(index) {
    const vp = viewport.value;
    if (!vp) return;
    const next = Math.max(0, Math.min(index, props.data.items.length - 1));
    active.value = next;
    cancelPending();
    const left = position(next);
    if (Math.abs(vp.scrollLeft - left) < 1) return;
    pending = next;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    vp.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
    settleTimer = setTimeout(cancelPending, 1000);
}

function onScroll() {
    const vp = viewport.value;
    if (!vp) return;
    if (pending !== null) {
        if (Math.abs(vp.scrollLeft - position(pending)) < 2) cancelPending();
        return;
    }
    const max = vp.scrollWidth - vp.clientWidth;
    if (max <= 0) return;
    if (vp.scrollLeft >= max - 2) {
        active.value = props.data.items.length - 1;
        return;
    }
    let nearest = 0;
    let distance = Infinity;
    props.data.items.forEach((_, index) => {
        const delta = Math.abs(vp.scrollLeft - position(index));
        if (delta < distance) {
            nearest = index;
            distance = delta;
        }
    });
    active.value = nearest;
}

function onKeydown(event) {
    if (event.target !== viewport.value) return;
    const destinations = {
        ArrowLeft: active.value - 1,
        ArrowRight: active.value + 1,
        Home: 0,
        End: props.data.items.length - 1,
    };
    if (!(event.key in destinations)) return;
    event.preventDefault();
    goTo(destinations[event.key]);
}

onBeforeUnmount(cancelPending);
</script>

<template>
    <section class="about__reco reveal" aria-labelledby="reco-title">
        <header class="about__reco-head">
            <AboutSectionTitle id="reco-title" class="about__reco-title">{{ data.title }}</AboutSectionTitle>
            <p class="about__reco-subtitle">{{ data.subtitle }}</p>
        </header>

        <div
            ref="viewport"
            class="about__reco-viewport"
            role="region"
            :aria-label="data.controls.region"
            tabindex="0"
            @scroll.passive="onScroll"
            @keydown="onKeydown"
            @pointerdown.passive="cancelPending"
            @wheel.passive="cancelPending"
        >
            <ul class="about__reco-track">
                <li
                    v-for="(item, i) in data.items"
                    :key="item.id"
                    class="about__reco-card"
                    :class="{ 'is-active': i === active, 'is-flipped': flipped === item.id }"
                >
                    <div class="about__reco-card__inner">
                        <div
                            :id="'reco-front-' + item.id"
                            class="about__reco-face about__reco-face--front"
                            :aria-hidden="flipped === item.id"
                            :inert="flipped === item.id"
                            @click="toggleFlip(item.id)"
                        >
                            <span class="about__reco-avatar" aria-hidden="true">{{ initials(item.name) }}</span>
                            <span class="about__reco-name">{{ item.name }}</span>
                            <span class="about__reco-role">{{ item.role }}</span>
                            <span class="about__reco-meta">
                                <span class="about__reco-date">{{ item.date }}</span>
                                <span class="tag tag--rqth about__reco-relation">{{ item.relation }}</span>
                            </span>
                        </div>
                        <div
                            :id="'reco-back-' + item.id"
                            class="about__reco-face about__reco-face--back"
                            :aria-hidden="flipped !== item.id"
                            :inert="flipped !== item.id"
                        >
                            <span class="about__reco-name">{{ item.name }}</span>
                            <div class="about__reco-excerpt">
                                <blockquote>« {{ item.text }} »</blockquote>
                            </div>
                            <a class="about__reco-link link--effect" :href="data.linkedin" target="_blank" rel="noopener noreferrer">
                                {{ data.controls.linkedin }} <LinkSymbol />
                            </a>
                        </div>
                    </div>
                    <button
                        type="button"
                        class="about__reco-toggle"
                        :aria-expanded="flipped === item.id"
                        :aria-controls="'reco-back-' + item.id"
                        :aria-label="(flipped === item.id ? data.controls.close : data.controls.read) + ' — ' + item.name" :title="(flipped === item.id ? data.controls.close : data.controls.read) + ' — ' + item.name"
                        @click="toggleFlip(item.id)"
                    >
                        {{ flipped === item.id ? data.controls.close : data.controls.read }}
                    </button>
                </li>
            </ul>
        </div>

        <div class="about__reco-nav">
            <MarklhorActionButton icon-only direction="left" class="about__reco-arrow" :aria-label="data.controls.previous" :disabled="active === 0" @click="goTo(active - 1)" />
            <div class="about__reco-dots" role="group" :aria-label="data.controls.choose">
                <button
                    v-for="(item, i) in data.items"
                    :key="item.id"
                    type="button"
                    class="about__reco-dot"
                    :class="{ 'is-active': i === active }"
                    :aria-label="data.controls.recommendation + ' ' + item.name" :title="data.controls.recommendation + ' ' + item.name"
                    :aria-pressed="i === active"
                    @click="goTo(i)"
                ></button>
            </div>
            <MarklhorActionButton icon-only direction="right" class="about__reco-arrow" :aria-label="data.controls.next" :disabled="active === data.items.length - 1" @click="goTo(active + 1)" />
        </div>
    </section>
</template>
