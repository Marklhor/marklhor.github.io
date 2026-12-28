<script setup>
import { ref, nextTick } from "vue";
import { documents } from "./fragments/documents";
import { page } from "../domain/page.content";
const ActiveDocument = () => documents[selected.value][2]();
const selected = ref(0);
const opened = ref(0);
const article = ref(null);
function select(index,count) {
    selected.value = index;
    opened.value = count;
    nextTick(() => article.value?.scrollTo(0,0));
}
defineExpose({select});
</script>
<template>
    <section class="pane files">
        <div data-keep-whole class="bar">
            <span class="mono">{{ page.documents }}</span>
            <span id="read">{{ opened }}/{{ documents.length }} {{ page.opened }}</span>
            <button id="zoom">{{ page.zoom }}</button>
        </div>
        <div data-keep-rows id="tabs">
            <button v-for="([name],i) in documents" :key="i" :data-doc="i" :aria-current="i===selected">
                {{ i+1 }} · {{ name }}
            </button>
        </div>
        <article data-keep-rows id="doc" ref="article">
            <small>{{ page.piece }} {{ selected+1 }} / {{ documents.length }}</small>
            <h2>{{ documents[selected][1] }}</h2>
            <ActiveDocument />
        </article>
        <div data-keep-whole class="pager">
            <button id="prev" :disabled="!selected">{{ page.previous }}</button>
            <button id="next" :disabled="selected===documents.length-1">{{ page.next }}</button>
        </div>
    </section>
</template>