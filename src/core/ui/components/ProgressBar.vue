<script setup>
import { useReadingProgress } from "../composables/useReadingProgress";

/* Barre de progression de lecture — toujours visible en haut de page
   (fixed, z-index au-dessus du header), même quand le header est replié. */
const { bar } = useReadingProgress();
</script>

<template>
    <div ref="bar" class="progressbar" aria-hidden="true"></div>
</template>
