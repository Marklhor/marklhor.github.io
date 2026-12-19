<script setup>
import { computed, defineAsyncComponent } from "vue";
import { useRoute } from "vue-router";
import { loadAboutPage } from "../contexts/site-about";
import { loadParcoursPage } from "../contexts/about";

const route = useRoute();
const AboutPage = defineAsyncComponent(loadAboutPage);
const ParcoursPage = defineAsyncComponent(loadParcoursPage);
// L’ancien accès au contenu reste utilisable par les liens déjà diffusés.
const legacyContent = computed(() => route.query.section === "contenu");
</script>

<template>
    <ParcoursPage v-if="legacyContent" />
    <AboutPage v-else />
</template>
