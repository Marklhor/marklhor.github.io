<script setup>
import { challenges, names } from "../domain/domain";
import { controls } from "../domain/screen.content";
import { readingHelp as ReadingHelp } from "./fragments/explanations";

const { session } = defineProps({ session: { type: Object, required: true }, submitLabel: String });
const { step, won } = session.state;
const Challenge = () => session.guardian(challenges[step]);
const CyclePanel = () => session.cyclePanel(step);
const StepContent = session.steps[step];
const Summary = () => session.summary();
const AdditionalQuestions = () => session.additionalQuestions();
</script>

<template>
    <template v-if="!won">
        <Challenge />
        <h2>{{ names[step] }}</h2>
        <div id="progress42"></div>
        <ReadingHelp />
    </template>
    <CyclePanel />
    <StepContent v-if="!won" :session="session" />
    <Summary v-else />
    <AdditionalQuestions />
    <template v-if="!won">
        <div class="row">
            <button v-if="step" data-action="back">{{ controls.back }}</button>
            <button class="primary" data-action="submit">{{ submitLabel }}</button>
        </div>
        <div id="pending42" tabindex="-1" role="status"></div>
        <div id="feedback" role="status" tabindex="-1"></div>
    </template>
</template>
