<script setup>
import { page } from "../domain/page.content";
defineProps({status: Object});
</script>
<template>
    <section class="hero">
        <div class="arena">
            <svg id="scene" viewBox="0 0 480 206" role="img" :aria-label="page.robot"></svg>
            <div class="boss">{{ page.robot }}</div>
        </div>
        <div v-if="status" data-keep-rows class="brief">
            <div class="mono" id="shield">
                <i v-for="n in page.phasesList.length" :key="n" :class="{off:n<=status.level}"></i>
                <span>{{ status.won ? page.won : (page.phasesList.length-status.level)+' / '+page.phasesList.length+' '+page.shields }}</span>
            </div>
            <h2 id="line">{{ status.title }}</h2><p id="context">{{ status.intro }}</p>
            <div id="stats">
                <div v-for="(value,i) in status.values" :key="i"><small>{{ page.measures[i] }}</small><b>{{ value }}</b></div>
            </div>
        </div>
    </section>
    <nav data-keep-rows id="phases" :aria-label="page.phases">
        <button v-for="([tag,title,step],i) in page.phasesList" :key="tag" :data-nav="step"
            :disabled="!status || i>status.level || status.won" :aria-current="status?.phase===i">
            <small>{{ tag }}</small>{{ title }}{{ i<status?.level ? ' ✓' : '' }}
        </button>
    </nav>
</template>