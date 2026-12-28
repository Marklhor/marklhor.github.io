<script setup>
import WorkshopField from "../WorkshopField.vue";
import { risks } from "../../domain/domain";
import { RISK_SCALE } from "../../domain/assessment";
import { workshopText as text } from "../../domain/messages";
import { workshopCopy as copy } from "../../domain/screen.content";
import { table } from "../fragments/documents";

const { session } = defineProps({ session: { type: Object, required: true } });
const Question = ({ name }) => session.questionView(name);
const RiskTable = () => table([text.defaillance, "G", "F", "D"], risks);
const Priority = () => session.ask("priority", text.quelRisqueTraitezVousEnPremier, risks.map(([label]) => label));
const Comparison = () => session.compareRisks();
</script>

<template>
    <p>{{ copy.pourComparerLesRisquesOnUtilise }}{{ RISK_SCALE.min }}{{ text.a }}{{ RISK_SCALE.max }}{{ copy.plusUnDefautEstDifficileA }}</p>
    <Question v-for="name in ['cause','effect','prevent']" :key="name" :name="name" />
    <RiskTable />
    <div class="notice">{{ text.multipliezLesTroisNotesGIndiqueLa }}</div>
    <WorkshopField v-for="([label],i) in risks" :key="i" :name="'score'+i" :title="label" :value="session.val('score'+i)" />
    <Priority />
    <Question name="control" />
    <WorkshopField name="residual" :title="text.apresCeControleFPasseA2" :value="session.val('residual')" />
    <Comparison />
</template>
