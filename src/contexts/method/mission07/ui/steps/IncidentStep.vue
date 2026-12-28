<script setup>
import { reactive } from "vue";
import { mm } from "../../domain/domain";
import { STATIONS, FAULTS, REPAIRS, SAMPLES, chain } from "../../domain/rules";
import { incidentReadings } from "../../domain/workshopChecks";
import { investigationText as text, workshopText } from "../../domain/messages";
import { investigationCopy as copy } from "../../domain/screen.content";

const { session } = defineProps({ session: { type: Object, required: true } });
const readings = incidentReadings();
const probes = reactive(session.state.probes);
const values = chain(SAMPLES[0], session.state.fault);
const Question = ({ name }) => session.questionView(name);
const Diagnosis = () => session.ask("diagnosis", text.ouApparaitLaPremierePerte, FAULTS);
const Repair = () => session.ask("diagnosisMeaning", text.quelleCorrectionVoulezVousTesterSurLe, REPAIRS);
const Output = () => session.benchOutput();
function measure(index) {
    if (!probes.includes(index)) probes.push(index);
}
</script>

<template>
    <div class="notice">{{ session.val("choice") === 2 ? workshopText.lesEssaisSurUnPosteSepareDe : workshopText.laNouvelleReceptionAEuLieuApres }}{{ workshopText.lesPiecesOntEteTrieesLeClient }}</div>
    <table>
        <thead><tr><th>{{ workshopText.brut }}</th><th>{{ workshopText.ecran }}</th><th>{{ workshopText.relu }}</th><th>{{ workshopText.verdict }}</th></tr></thead>
        <tbody><tr v-for="row in readings" :key="row.raw">
            <td>{{ mm(row.raw) }}</td><td>{{ mm(row.raw) }}</td><td>{{ mm(row.reopened).slice(0,-1) }}</td><td>{{ row.result }}</td>
        </tr></tbody>
    </table>
    <Question name="stop" />
    <Question name="fix" />
    <section class="item">
        <small>{{ copy.b17BancDeDiagnostic }}</small>
        <h3>{{ copy.ouDisparaitLeMillieme }}</h3>
        <p>{{ copy.lInstrumentLEcranEtLe }}</p>
        <div id="probePoints">
            <div class="stations">
                <button v-for="(label,i) in STATIONS" :key="label" :data-station="i" @click="measure(i)">
                    {{ label }}<small>{{ probes.includes(i) ? mm(values[i]) + ' mm' : text.mesurer }}</small>
                </button>
            </div>
        </div>
        <Diagnosis />
        <Repair />
        <button class="primary" data-action="retest" @click.stop="session.runDiagnosis">{{ text.rejouerLesTroisMesures }}</button>
        <div id="benchOutput" role="status"><Output /></div>
    </section>
</template>
