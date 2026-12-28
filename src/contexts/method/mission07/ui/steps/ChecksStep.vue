<script setup>
import { packs } from "../../domain/domain";
import { workshopText as text } from "../../domain/messages";
import { workshopCopy as copy, controls } from "../../domain/screen.content";
import { choice } from "../fragments/workshop";

const { session } = defineProps({ session: { type: Object, required: true } });
const Rows = () => session.customRows();
const Evidence = () => choice("packs", packs, session.val("packs") || [], true);
const Cost = () => session.costPanel();
const Lab = () => session.lab();
</script>

<template>
    <p>{{ copy.votreRegleActuelle }}</p>
    <pre>{{ session.formula() }}</pre>
    <h3>{{ copy.essayezLesDeuxLimites }}</h3>
    <p>{{ copy.pourChaqueBorneTestezLaValeur }}</p>
    <div class="bench">
        <input id="sample" type="text" inputmode="decimal" :placeholder="controls.measure" :aria-label="controls.diameter" />
        <select id="expected" :aria-label="controls.prediction">
            <option>{{ copy.ok }}</option>
            <option>{{ copy.nok }}</option>
        </select>
        <button data-action="add">{{ text.ajouter }}</button>
    </div>
    <div id="rowError" role="status"></div>
    <div id="rows"><Rows /></div>
    <h3>{{ copy.quellesPreuvesJoindreAuProcesVerbal }}</h3>
    <p>{{ copy.verifiezLesTroisPremieresExigencesDu }}</p>
    <Evidence />
    <div id="total"><Cost /></div>
    <Lab />
</template>
