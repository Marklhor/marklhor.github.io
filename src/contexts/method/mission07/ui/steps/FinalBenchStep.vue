<script setup>
import { mm } from "../../domain/domain";
import { simulationCopy as copy } from "../../domain/screen.content";
import { simulationText as text } from "../../domain/messages";
import WorkshopField from "../WorkshopField.vue";

const { session } = defineProps({ session: { type: Object, required: true } });
const { stage } = session;
const Patch = () => session.questionView("patch");
const Release = () => session.ask("release", text.queFaitesVousDuDossier, [
    text.autoriserUneSerieCourteDesQueLes,
    text.maintenirLeBlocageSiUnEcartSubsiste,
    text.siToutesLesMesuresRestentExactesRepeter
]);
</script>

<template>
    <p>{{ copy.lEquipeAMisLesPieces }}</p>
    <Patch />
    <button data-action="run37" @click.stop="session.run37">{{ text.rejouerLesHuitMesures }}</button>
    <div id="proof37" role="status">
        <template v-if="stage.proof">
            <table>
                <thead><tr><th>{{ text.depart }}</th><th>{{ text.fichierRouvert }}</th><th>{{ text.resultat }}</th></tr></thead>
                <tbody><tr v-for="(row,i) in stage.proof" :key="i">
                    <td>{{ mm(row.n) }}</td><td>{{ mm(row.exported) }}</td><td>{{ row.ok ? text.fidele : text.ecart }}</td>
                </tr></tbody>
            </table>
            <div class="notice">{{ text.comparezChaquePaireVerifiezNotammentLeCas }}</div>
        </template>
        <div v-else-if="stage.proofHint" class="notice">{{ stage.proofHint }}</div>
    </div>
    <WorkshopField name="count37" :title="text.combienDeMesuresOntChangeQuandVous" :value="session.val('count37')" />
    <Release />
</template>
