<script setup>
import { reactive } from "vue";
import { revisionCopy, riskTask, expenseCopy } from "../domain/quality-copy";
import { page } from "../domain/page.content";
import MissionField from "./MissionField.vue";
defineProps({ comparison:Array });
defineEmits(["confirm"]);
const input = reactive({});
</script>
<template>
    <small>{{ page.before }}</small><h2>{{ page.question }}</h2>
    <p>{{ revisionCopy.changedRisk }}</p>
    <ol><li v-for="item in comparison" :key="item">{{ item }}</li></ol>
    <MissionField field="revised" id="revisedCost" :label="page.cost" numeric v-model="input.price" />
    <MissionField field="revisionPlan" v-model="input.answer" />
    <MissionField field="breakEven" :label="riskTask.question" numeric v-model="input.threshold" />
    <MissionField field="tiePlan" v-model="input.tiePlan" />
    <MissionField field="tieReason" v-model="input.tieReason" />
    <MissionField field="budgetPlan" v-model="input.budget" />
    <MissionField field="maximum" :label="expenseCopy.question" numeric v-model="input.maximum" />
    <button class="primary" data-action="riskReview" @click.stop="$emit('confirm',input)">{{ page.confirm }}</button>
    <p id="revisedHint" role="status"></p>
</template>