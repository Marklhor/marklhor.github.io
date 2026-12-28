<script setup>
import { ref, shallowRef } from "vue";
import { page } from "../domain/page.content";
const items = shallowRef([]);
const active = ref(0);
function display(awards) {
    items.value = awards;
    active.value = 0;
}
defineExpose({display});
</script>
<template>
    <dialog id="victory" aria-labelledby="awardTitle">
        <div class="awardCard">
            <div class="mono caption" id="winStatus"></div><h2 id="awardTitle"></h2>
            <div id="podium"></div>
            <div id="awardChoices" role="group" :aria-label="page.distinctions">
                <button v-for="(award,i) in items" :key="award.id" :data-award="award.id"
                    :aria-pressed="i===active" @click="active=i">★ {{ award.title }}</button>
            </div>
            <p id="earned" aria-live="polite">{{ items[active]?.description }}</p>
            <div class="row">
                <button id="speak">{{ page.replay }}</button><button id="muteWin">{{ page.sound }}</button>
                <button class="primary" id="leave"></button>
            </div>
            <p role="status" id="audioInfo" class="tip"></p><p id="closingWords"></p>
        </div>
    </dialog>
</template>