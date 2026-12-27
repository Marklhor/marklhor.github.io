<script setup>
import { workshopHelpCopy as copy } from "../../domain/interface.content";
import { ref, nextTick } from "vue";
import { useWorkshop } from "../workshop/session";
import { useDiagnosis } from "../workshop/diagnosis";
import { renderLesson } from "../workshop/lessonViews";
const w = useWorkshop();
const { unlocked } = useDiagnosis(w);
const lesson = ref(null),
    words = ref(null),
    body = ref(null);
const view = ref("start"),
    side = ref("before");
const views = copy.views;
function selectSide(value) {
    side.value = value;
}
const Content = () => renderLesson(w, view.value, side.value, { openLesson, selectSide });
function openLesson(key) {
    if (key !== "start" && !unlocked.value) return;
    if (key !== "start") w.markHelp();
    view.value = key;
    side.value = "before";
    if (!lesson.value.open) lesson.value.showModal();
    nextTick(() => {
        body.value.scrollTop = 0;
        body.value.focus({ preventScroll: true });
    });
}
function openWords() {
    words.value.showModal();
    w.focus("#definitions");
}
defineExpose({ openWords, openLesson });
</script>
<template>
    <dialog id="words" ref="words" aria-labelledby="wordtitle">
        <div class="lessonHead">
            <h2 id="wordtitle">{{ copy.glossary }}</h2>
            <button
                id="wordsClose"
                :title="copy.closeGlossary"
                :aria-label="copy.closeGlossary"
                @click="words.close()"
            >
                ✕
            </button>
        </div>
        <dl id="definitions" tabindex="0">
            <template v-for="[word, meaning] in [...w.teaching[w.index].words, ...w.sharedWords]" :key="word">
                <dt>{{ word }}</dt>
                <dd>{{ meaning }}</dd>
            </template>
        </dl>
    </dialog>
    <dialog ref="lesson" id="lesson" aria-labelledby="lessonTitle">
        <div class="lessonHead">
            <div>
                <small>{{ copy.subtitle }}</small>
                <h2 id="lessonTitle">{{ w.d.label }}</h2>
            </div>
            <button
                data-close
                :aria-label="copy.closeReview"
                :title="copy.closeReview"
                @click="lesson.close()"
            >
                ✕
            </button>
        </div>
        <nav :aria-label="copy.sections">
            <button
                v-for="(label, key) in views"
                :key="key"
                :data-view="key"
                :disabled="key !== 'start' && !unlocked"
                :aria-pressed="view === key"
                @click="openLesson(key)"
            >
                {{ label }}
            </button>
        </nav>
        <p id="lockinfo" :hidden="unlocked">{{ copy.locked }}</p>
        <section
            ref="body"
            id="lessonBody"
            tabindex="0"
            :aria-label="copy.explanations"
        >
            <Content />
        </section>
        <div class="lessonFoot">
            <button class="primary" data-close @click="lesson.close()">{{ copy.returnLabel }}</button>
        </div>
    </dialog>
</template>
