<script setup>
import { reactive } from "vue";
import { roles } from "../domain/domain";

const { session } = defineProps({ session: { type: Object, required: true } });
const heard = reactive(session.state.met);
function listen(index) {
    if (heard.has(index)) return;
    heard.add(index);
    session.changed();
}
</script>

<template>
    <div v-for="([question, answer], index) in roles" :key="index" class="item">
        <button :data-person="index" :aria-expanded="heard.has(index)" @click="listen(index)">{{ question }}</button>
        <p v-if="heard.has(index)">{{ answer }}</p>
    </div>
</template>
