<script setup>
import { reactive } from "vue";
import { updateCopy as copy } from "../domain/update.content";
import { page } from "../domain/page.content";
import { revisionCopy } from "../domain/quality-copy";
import MissionField from "./MissionField.vue";
import ReadingTable from "./ReadingTable.vue";
defineProps({ step:String, conclusion:String, rows:Array, pairs:Array, differences:Array });
defineEmits(["start","review","test","interpret","reopen"]);
const input = reactive({});
</script>

<template>
    <div @click.stop @change.stop>
        <small>{{ copy.heading }}</small><p>{{ conclusion }}</p>
        <h2>{{ copy.title }}</h2><p>{{ copy.intro }}</p>
        <template v-if="step==='incomplete'">
            <p role="alert">{{ revisionCopy.missing }}</p>
            <button data-action="reference" @click="$emit('start')">{{ revisionCopy.retry }}</button>
        </template>
        <template v-else>
            <button class="primary" data-action="reference" :disabled="!!rows" @click="$emit('start')">{{ copy.start }}</button>
            <div v-if="rows" id="results45">
                <h3 id="refTitle" tabindex="-1">{{ copy.references }}</h3>
                <ReadingTable :rows="rows.filter(r=>r.kind==='reference')" />
                <h3>{{ copy.repeat }}</h3><p>{{ revisionCopy.glossary }}</p><p>{{ copy.device }}</p>
                <ReadingTable :rows="rows.filter(r=>r.kind==='repeat')" />
                <h3>{{ copy.fresh }}</h3><p>{{ copy.imports }}</p>
                <ReadingTable :rows="rows.filter(r=>r.kind==='new')" />
            </div>
            <div id="analysis45">
                <template v-if="step==='review'">
                    <MissionField field="files45" id="changes" :label="copy.changed" v-model="input.changes" />
                    <MissionField field="update" v-model="input.decision" />
                    <button class="primary" data-action="checkUpdate" @click="$emit('review',input)">{{ page.claim }}</button>
                    <p id="updateHint" role="status"></p>
                </template>
                <template v-if="step==='method' || step==='pairs'">
                    <h3>{{ copy.method }}</h3><p>{{ revisionCopy.pairing }}</p>
                    <div v-if="step==='method'" id="pairing">
                        <MissionField field="method" v-model="input.method" />
                        <button class="primary" data-action="pair" @click="$emit('test',input.method)">{{ copy.run }}</button>
                        <p id="methodHint" role="status"></p>
                    </div>
                    <div v-else id="pairing">
                        <ReadingTable :rows="pairs" paired />
                        <MissionField field="routes" v-model="input.routes" />
                        <button class="primary" data-action="interpret" @click="$emit('interpret',input.routes)">{{ copy.verify }}</button>
                        <p id="pairHint" role="status"></p>
                    </div>
                </template>
                <template v-if="step==='plan'">
                    <h3 id="nextTitle" tabindex="-1">{{ copy.hold }}</h3><p>{{ differences.join(' · ') }}</p><p>{{ copy.prepare }}</p>
                    <MissionField field="nextAction" v-model="input.nextAction" />
                    <MissionField field="repeat" v-model="input.repeat" />
                    <button class="primary" data-action="reopen" @click="$emit('reopen',input)">{{ copy.confirm }}</button>
                    <p id="reopenHint" role="status"></p>
                </template>
            </div>
        </template>
    </div>
</template>