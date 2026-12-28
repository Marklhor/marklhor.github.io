<script setup>
import { paths, gates } from "../../domain/domain";
import { workshopText as text } from "../../domain/messages";
import { workshopCopy as copy, controls } from "../../domain/screen.content";

const { session } = defineProps({ session: { type: Object, required: true } });
const Decision = () => session.ask("path", text.quiDoitDeciderSiUnePiecePeut, paths);
const Menu = ({ name, title, options }) => session.menu(name, title, options);
const Limit = ({ name, title }) => session.field(name, title, "mm");
const Reserve = () => session.reserve();
const Guard = () => session.guardField();
const Lab = () => session.lab();
</script>

<template>
    <Decision />
    <div id="reserve"><Reserve /></div>
    <h3>{{ copy.modifiezLaRegleExecutee }}</h3>
    <p>{{ copy.iciXDesigneLeDiametreEn }}</p>
    <Menu name="precision" :title="text.mesureUtiliseePourDecider" :options="[text.arrondieAuDixieme,text.avecLesTroisChiffresDOrigine]" />
    <div class="cols">
        <Limit name="lo" :title="text.limiteBasse" />
        <Menu name="left" :title="text.limiteBasseAGaucheDeX" :options="controls.comparisons" />
        <Menu name="right" :title="text.limiteHauteADroiteDeX" :options="controls.comparisons" />
        <Limit name="hi" :title="text.limiteHaute" />
    </div>
    <pre id="code">{{ session.formula() }}</pre>
    <Menu name="input" :title="text.entreeVideOuEnPouces" :options="gates[0]" />
    <Menu name="display" :title="text.ecranOperateur" :options="[text.uneDecimaleEtVoyant,text.troisDecimalesUniteBornesEtMotif]" />
    <Menu name="journal" :title="text.journalDeControle" :options="gates[1]" />
    <div id="guard"><Guard /></div>
    <Lab />
</template>
