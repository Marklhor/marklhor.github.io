<script setup>
import { reactive, computed } from "vue";
import MissionField from "./MissionField.vue";
import ReadingTable from "./ReadingTable.vue";
import { RETURN_KEYS } from "../domain/acceptance";
import { returnCopy } from "../domain/quality-copy";
const props=defineProps({ trial:Object, final:Boolean, refusal:String });
defineEmits(["run","confirm","next"]);
const keys=computed(()=>props.final?RETURN_KEYS.final:RETURN_KEYS.initial);
const answer=reactive({parts:"",changes:"",decision:""});
</script>
<template>
    <template v-if="refusal">
        <h2>{{ returnCopy.suspended }}</h2>
        <p>{{ returnCopy[refusal] }}</p>
        <button class="primary" data-action="nextReturn" @click.stop="$emit('next')">{{ returnCopy.next }}</button>
    </template>
    <template v-else>
        <h2>{{ final ? returnCopy.final : returnCopy.title }}</h2>
        <p>{{ returnCopy.intro }}</p>
        <button class="primary" data-action="runReturn" :disabled="!!trial" @click.stop="$emit('run')">{{ returnCopy.run }}</button>
        <div v-if="trial" id="returnPanel" tabindex="-1">
            <ReadingTable :rows="trial.rows" />
            <ReadingTable paired :rows="trial.pairs" />
            <MissionField :field="keys[0]" :label="returnCopy.question" v-model="answer.parts" />
            <MissionField :field="keys[1]" :label="returnCopy.changes" v-model="answer.changes" />
            <MissionField :field="keys[2]" v-model="answer.decision" />
            <button class="primary" data-action="checkReturn" @click.stop="$emit('confirm',answer)">{{ returnCopy.verify }}</button>
            <p id="returnHint" role="status"></p>
        </div>
    </template>
</template>