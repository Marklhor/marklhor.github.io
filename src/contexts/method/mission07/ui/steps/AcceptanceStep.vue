<script setup>
import { computed, nextTick, watch } from "vue";
import { decisions, mm } from "../../domain/domain";
import { proposals, tariffs } from "../../domain/strategy";
import { strategyCopy as copy, workshopCopy } from "../../domain/screen.content";
import { strategyText as text, workshopText, interfaceText } from "../../domain/messages";
import { choice, costText } from "../fragments/workshop";

const { session } = defineProps({ session: { type: Object, required: true } });
const { stage } = session;
const Question = ({ name }) => session.questionView(name);
const Offers = () => choice("offer", proposals.map(p => p.title), session.val("offer"));
const Counters = () => choice("counter", tariffs.map(t => t.title), session.val("counter"));
const Decision = () => session.ask("choice", workshopText.queProposezVousAuClient, decisions);
const Cost = () => costText(session.estimate());
const proposal = computed(() => proposals[stage.offer]);
const passed = computed(() => stage.regression?.every(row => row.expected === row.actual));
watch(proposal, () => nextTick(session.labelQuestions));
</script>

<template>
    <section class="contract">
        <small>{{ copy.demandeClientAvenantB }}</small>
        <h3>{{ copy.nousAvonsUneDeuxiemeBagueA }}</h3>
        <p>{{ copy.laReferenceBMesure25000 }}<b>{{ copy.text2000Et3Jours }}</b>{{ copy.apresLesEssaisDeA }}</p>
        <p>{{ copy.voiciLaRegleUtiliseePourA }}</p>
        <pre>{{ copy.functionAccepterDiametreReturnDiametre19800 }}</pre>
        <Question name="review" />
        <Question name="refactor" />
        <button data-action="compare" @click.stop="session.compare">{{ text.testerABEtUneReferenceInconnue }}</button>
        <div id="regression" role="status">
            <template v-if="stage.regression">
                <table>
                    <thead><tr><th>{{ text.ref }}</th><th>mm</th><th>{{ text.cible }}</th><th>{{ text.resultat }}</th></tr></thead>
                    <tbody><tr v-for="row in stage.regression" :key="row.ref+row.n">
                        <td>{{ row.ref }}</td><td>{{ mm(row.n) }}</td><td>{{ row.expected }}</td>
                        <td><b :class="row.expected === row.actual ? 'good' : 'bad'">{{ row.actual }}</b></td>
                    </tr></tbody>
                </table>
                <div class="notice">{{ passed ? text.lesHuitControlesPassentYComprisLe : text.unChangementDeReferenceFausseLeResultat }}</div>
            </template>
            <template v-else>{{ stage.regressionHint }}</template>
        </div>
    </section>
    <h3>{{ copy.negociezAvecLeFournisseur }}</h3>
    <p>{{ copy.selectionnezUnePropositionVousPouvezChanger }}</p>
    <Offers />
    <div id="reply" :key="stage.offer">
        <div v-if="proposal" class="notice">{{ text.fournisseur }}{{ proposal.reply }}</div>
        <template v-if="proposal?.cost">
            <Counters />
            <button data-action="sign" @click.stop="session.sign">{{ text.soumettreCetAccord }}</button>
        </template>
    </div>
    <div id="deal" role="status"><div v-if="stage.deal" class="notice">{{ stage.deal }}</div></div>
    <h3>{{ workshopCopy.decisionDeReception }}</h3>
    <div class="notice">{{ workshopText.preuvesSurBancValidees }}<Cost /></div>
    <button data-proof="1">{{ workshopText.relireE4 }} ↗</button>
    <Decision />
    <div id="impact">
        <div v-if="stage.choice !== null" class="notice">{{ stage.choice === 0 ? interfaceText.risqueDeSortieNonMaitriseLeClient : stage.impact }}</div>
    </div>
    <Question name="proof" />
</template>
