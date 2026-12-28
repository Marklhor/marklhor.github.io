<script setup>
import { nextTick, reactive, ref } from "vue";
import { controls } from "../../domain/screen.content";
import MissionField from "../MissionField.vue";
import WorkshopField from "../WorkshopField.vue";
import { MONITORING } from "../../domain/quality";
import { SERIES } from "../../domain/rules";
import { qualityFields, qualityCopy } from "../../domain/quality-copy";
import { qualityUiText, workshopText, investigationText } from "../../domain/messages";

const { session } = defineProps({ session: { type: Object, required: true } });
const keys = Object.keys(MONITORING);
const plan = reactive({ ...session.state.scope });
const planned = ref(session.state.planned);
const collection = reactive(session.state.collection);
const stations = ref(null);
const Question = ({ name }) => session.questionView(name);

async function confirm() {
    if (!session.confirmScope({ ...plan })) return;
    planned.value = true;
    await nextTick();
    stations.value?.querySelector("button")?.focus();
}
function collect(index) {
    if (!planned.value || collection.includes(index)) return;
    collection.push(index);
    session.refreshCycle();
}
</script>

<template>
    <p>{{ qualityCopy.monitor }}</p>
    <div id="scope">
        <div v-if="planned" class="notice">{{ keys.map(key => qualityFields[key][1][plan[key]]).join(" · ") }}</div>
        <template v-else>
            <MissionField v-for="key in keys" :key="key" :field="key" v-model="plan[key]" />
            <button class="primary" data-action="scope" @click.stop="confirm">{{ qualityUiText.verifierMonPlanDeControle }}</button>
            <p id="scopeHint" role="status"></p>
        </template>
    </div>
    <div id="series" ref="stations">
        <div class="stations">
            <button v-for="([label,total,errors],i) in SERIES" :key="label" :data-series="i" :disabled="!planned" @click="collect(i)">
                {{ label }}<small>{{ collection.includes(i) ? total + controls.traces + errors + investigationText.ecartS : investigationText.relever }}</small>
            </button>
        </div>
    </div>
    <WorkshopField name="ratio" :title="workshopText.surLesTroisPeriodesReuniesQuelPourcentage" :placeholder="controls.percentage" :value="session.val('ratio')" />
    <Question name="close" />
    <Question name="owner" />
</template>
