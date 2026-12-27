<script setup>
import { skillCubeCopy as copy } from "../../domain/interface.content";
import { ref, computed, nextTick } from "vue";
import { useWorkshop } from "../workshop/session";
import { useCubeMotion, rotations } from "../workshop/motion";
import WorkshopBook from "./WorkshopBook.vue";
import SecretMission from "./SecretMission.vue";
const w = useWorkshop();
const { remember, notice } = w;
const trophy = ref(null),
    stage = ref(null),
    solid = ref(null),
    sign = ref(null),
    preferences = ref(null);
const tab = ref(0),
    revealed = ref(false);
const full = computed(() => w.allBadges());
const {
    face,
    turnCube,
    celebrate,
    stopAnimation,
    reduced,
    keydown,
    pointerdown,
    pointermove,
    lostpointercapture,
} = useCubeMotion(stage, solid, sign);
const icons = [
    "M6 5v32h9V5M6 17h30v6H6M27 17V8h8v9M20 17v-5M7 29h7",
    "M10 4h16l8 8v27H10ZM26 4v9h8M16 20h11M16 28l4 4 9-9",
    "M6 9h32v29H6ZM6 18h32M14 5v8M30 5v8M14 27l5 5 10-10",
    "M22 4 6 10v10q0 12 16 20 16-8 16-20V10ZM14 21l6 6 10-11",
    "M29 29l11 11M32 18a14 14 0 1 1-28 0 14 14 0 1 1 28 0M11 19h14M18 12v14",
    "M16 5h12v10H16ZM4 29h12v10H4ZM28 29h12v10H28ZM22 15v7H10v7M22 22h12v7",
];
const questions = copy.questions;
const suggestions = copy.suggestions;
const meanings = copy.meanings;
const hues = ["#ff9945", "#6ccaff", "#abbacd", "#ef872c", "#93cfff", "#c8d4e4"];
function trace(i) {
    const log = w.saved[i].log,
        lab = w.labs[i];
    if (!lab.solutions[log.at(-1)?.m]) return "";
    const score = (m) => lab.tests.filter(([_, v, ...args]) => lab.run(m, ...args)[0] === v).length;
    return (
        copy.journey +
        log.map((t) => score(t.m) + "/" + lab.tests.length).join(" → ") +
        copy.prototype +
        lab.solutions[log.at(-1).m][0] +
        ". " +
        copy.outcomes[i]
    );
}
const traces = computed(() => w.saved.map((item, i) => (item.won ? trace(i) : "")));
const expanded = ref(false);
function toggleFollowUp() {
    expanded.value = !expanded.value;
    revealed.value = false;
}
function changeTab(i) {
    if (i && !full.value) return;
    stopAnimation();
    tab.value = i;
    trophy.value.scrollTop = 0;
}
async function open(animate) {
    changeTab(0);
    if (preferences.value) preferences.value.open = false;
    expanded.value = revealed.value = false;
    turnCube(full.value ? 0 : w.index);
    trophy.value.showModal();
    await nextTick();
    if (animate && full.value && trophy.value?.open) celebrate();
}
defineExpose({ open, openBook: () => changeTab(1) });
</script>
<template>
    <dialog id="trophy8" ref="trophy" aria-labelledby="title8" @close="stopAnimation">
        <div class="top8">
            <small id="title8">{{ w.demo ? copy.demoTitle : copy.title }}</small>
            <span id="counter9">{{ w.progress() }}/{{ w.labs.length }}</span>
            <button :aria-label="copy.close" :title="copy.close" id="close8" @click="trophy.close()">
                ×
            </button>
        </div>
        <nav id="tabs9" :aria-label="copy.rewards">
            <button
                v-for="(label, i) in copy.tabs"
                :key="i"
                :aria-pressed="tab === i"
                :disabled="i !== 0 && !full"
                @click="changeTab(i)"
            >
                {{ label }}
            </button>
        </nav>
        <section id="cube9" :hidden="tab !== 0">
            <div class="columns8">
                <div>
                    <div
                        id="stage8"
                        ref="stage"
                        tabindex="0"
                        role="group"
                        :aria-label="copy.hint"
                        @keydown="keydown"
                        @pointerdown="pointerdown"
                        @pointermove="pointermove"
                        @lostpointercapture="lostpointercapture"
                    >
                        <div class="ring8"></div>
                        <div class="ring8 inner8"></div>
                        <div id="solid8" ref="solid">
                            <div
                                v-for="([y, x], i) in rotations"
                                :key="i"
                                class="tile8"
                                :class="{ lit8: w.saved[i].won }"
                                :style="{
                                    '--pose': 'rotateY(' + y + 'deg) rotateX(' + x + 'deg)',
                                    '--hue': hues[i],
                                }"
                            >
                                <svg viewBox="0 0 44 44" aria-hidden="true">
                                    <path
                                        :d="icons[i]"
                                        stroke="currentColor"
                                        fill="none"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2.6"
                                    />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div class="nav8">
                        <button
                            id="prev8"
                            @click="turnCube(face - 1)"
                            :title="copy.previous"
                            :aria-label="copy.previous"
                        >
                            ←
                        </button>
                        <button id="replay8" :disabled="!full" :hidden="reduced" @click="celebrate">
                            {{ copy.replay }}
                        </button>
                        <button
                            id="next8"
                            @click="turnCube(face + 1)"
                            :title="copy.next"
                            :aria-label="copy.next"
                        >
                            →
                        </button>
                    </div>
                </div>
                <div>
                    <div id="faces8">
                        <button
                            v-for="(skill, i) in w.skills8"
                            :key="skill"
                            :aria-pressed="face === i"
                            @click="turnCube(i)"
                        >
                            <svg viewBox="0 0 44 44" aria-hidden="true">
                                <path
                                    :d="icons[i]"
                                    stroke="currentColor"
                                    fill="none"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke-width="2.6"
                                />
                            </svg>
                            {{ w.saved[i].won ? "" : "0" + (i + 1) + " " }}{{ skill }}
                        </button>
                    </div>
                    <div id="detail8">
                        <div
                            v-for="(_, i) in w.skills8"
                            :key="i"
                            class="skill-description"
                            :inert="i !== face"
                            :aria-hidden="i !== face"
                            :aria-live="i === face ? 'polite' : 'off'"
                        >
                            <small>0{{ i + 1 }} · {{ w.labs[i].label }}</small>
                            <h3>{{ w.skills8[i] }}</h3>
                            <p>{{ meanings[i] }}</p>
                            <template v-if="w.saved[i].won">
                                <p class="good">✓ {{ w.kind8[i] }}</p>
                                <p class="trace12">{{ traces[i] }}</p>
                                <details class="follow10" :open="expanded">
                                    <summary @click.prevent="toggleFollowUp">{{ copy.followUp }}</summary>
                                    <p>{{ questions[i] }}</p>
                                    <button v-if="!revealed" @click="revealed = true">{{ copy.clue }}</button>
                                    <span v-else>{{ suggestions[i] }}</span>
                                </details>
                            </template>
                            <button
                                v-else
                                :id="face === i ? 'resume8' : undefined"
                                @click="
                                    trophy.close();
                                    w.select(i);
                                "
                            >
                                {{ copy.resume }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div id="sign9" ref="sign" :hidden="!full">
                <p>{{ copy.approach }}</p>
                <b>{{ copy.thanks }}</b>
                  {{ copy.signature }}
            </div>
        </section>
        <WorkshopBook :hidden="tab !== 1" />
        <SecretMission v-if="tab === 2 && full" />
        <details v-if="!w.demo" id="preferences10" ref="preferences">
            <summary>{{ copy.preferences }}</summary>
            <footer id="save9">
                <label>
                    <input
                        type="checkbox"
                        id="remember9"
                        :checked="remember"
                        @change="
                            w.setRemember($event.target.checked);
                            $event.target.checked = remember;
                        "
                    />
                    {{ copy.remember }}
                </label>
                <button id="clear9" @click="w.clearProgress">{{ copy.clear }}</button>
                <small id="notice9" role="status">{{ notice }}</small>
            </footer>
        </details>
    </dialog>
</template>

<style scoped>
/* Les six descriptions partagent une cellule dimensionnée par la plus haute. */
#detail8 {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
}
.skill-description {
    grid-area: 1 / 1;
}
.skill-description[inert] {
    visibility: hidden;
}
</style>
