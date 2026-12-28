<script setup>
import MissionInterview from "../MissionInterview.vue";
import WorkshopField from "../WorkshopField.vue";
import { objectives, plan } from "../../domain/domain";
import { workshopText as text } from "../../domain/messages";
import { workshopCopy as copy } from "../../domain/screen.content";

const { session } = defineProps({ session: { type: Object, required: true } });
const types = objectives.map(([, type]) => type);
const Question = ({ name }) => session.questionView(name);
const PlanQuestion = ({ index }) => session.ask("q" + index, ...plan[index]);
</script>

<template>
    <p>{{ copy.lePosteControleDesBaguesDes }}</p>
    <MissionInterview :session="session" />
    <Question name="talk" />
    <h3>{{ copy.classezLesTroisAffirmations }}</h3>
    <WorkshopField v-for="i in [2,0,1]" :key="i" :name="'type'+i" :title="objectives[i][0]"
        :options="types" :value="session.val('type'+i)" />
    <PlanQuestion v-for="(_,i) in plan" :key="i" :index="i" />
    <Question name="need" />
    <details>
        <summary>{{ text.besoinDUnIndice }}</summary>
        <p>{{ text.leVoyantPeutEtreVertAlorsQue }}</p>
    </details>
</template>
