<script setup>
import { presentationCopy as copy } from "../../domain/screen.content";
import { presentationText as text } from "../../domain/messages";
import { closing } from "../../domain/presentation";

const { session } = defineProps({ session: { type: Object, required: true } });
const Objections = () => session.objectionPanel();
const Questions = () => closing.map(session.committeeField);
const IndustrialPanel = () => session.industrialPanel();
const Hearing = () => session.hearingChallenge();
const Briefing = () => session.briefing();
</script>

<template>
    <section v-if="session.stage.hearing" class="item" id="hearing">
        <small>{{ copy.j37ComiteDeReception }}</small>
        <h2>{{ copy.fautIlRedemarrerCeSoir }}</h2>
        <p><b>{{ copy.production }}</b>{{ copy.uneJourneeDePlusAL }}</p>
        <p><b>{{ copy.fournisseur }}</b>{{ copy.lesHuitEssaisPassentMonEquipe }}</p>
        <p><b>{{ copy.qualite }}</b>{{ copy.jeSeraiDisponibleDemainA8 }}</p>
        <div class="notice">{{ text.vousPilotezLeProjetLaProcedureExige }}</div>
        <Objections />
        <Questions />
        <IndustrialPanel />
        <Hearing />
        <div id="briefing" aria-live="polite"><Briefing /></div>
    </section>
</template>
