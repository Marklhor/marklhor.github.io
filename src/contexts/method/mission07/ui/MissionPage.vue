<script setup>
import { onMounted, onBeforeUnmount, shallowRef, ref } from "vue";
import { BackToTop, vFirstScreen } from "../../../../core/ui";
import { createSession } from "./session";
import { page } from "../domain/page.content";
import { createPanels } from "./panels";
import MissionDossier from "./MissionDossier.vue";
import MissionStatus from "./MissionStatus.vue";
import VictoryDialog from "./VictoryDialog.vue";
import "./mission.css";

const host = ref(null);
const modal = ref(null);
const status = shallowRef();
const dossier = ref(null);
const victory = ref(null);
const session = shallowRef(null);
const panels = createPanels();
onMounted(() => {
    session.value = createSession(host.value, {
        ...panels,
        showStatus: value => status.value = value,
        displayDocument: (index,count) => dossier.value.select(index,count),
        displayAwards: items => victory.value.display(items),
    });
});
onBeforeUnmount(() => {
    session.value?.stop();
    panels.dispose();
});
</script>

<template>
    <div v-first-screen class="mission07" ref="host">
        <div class="mission-toolbar">
            <RouterLink class="brand" to="/ma-methode">‹ {{ page.returnLabel }}</RouterLink>
            <div class="spacer"></div>
            <button type="button" v-for="name in ['history','motion','sound','reset']" :key="name" :id="name"></button>
        </div>
        <div class="mission-body">
            <div class="heading">
                <div><div class="eyebrow">{{ page.label }}</div><h1>{{ page.title }}</h1></div>
                <div class="info">{{ page.info }} <button id="rules">{{ page.rules }}</button></div>
            </div>
            <MissionStatus :status="status" />
            <div id="paneSwitch" data-keep-whole class="mobile">
                <button id="seeDocs">{{ page.dossier }}</button>
                <button id="seePlay">{{ page.play }}</button>
            </div>
            <div class="workspace" id="work">
                <MissionDossier ref="dossier" />
                <section class="pane play">
                    <div data-keep-whole class="bar">
                        <span class="mono">{{ page.console }}</span>
                        <span class="mono" id="phase">{{ status?.stage }}</span>
                    </div>
                    <div data-keep-rows id="game"></div>
                </section>
            </div>
        </div>
        <dialog id="modal" ref="modal">
            <div class="modal-actions"><button type="button" @click.stop="modal.close()">{{ page.close }}</button></div>
            <div id="content"></div>
        </dialog>
        <VictoryDialog ref="victory" />
    </div>
    <BackToTop />
</template>
