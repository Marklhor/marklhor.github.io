<script setup>
import { computed } from "vue";
import { useTheme } from "../composables/useTheme";

import { site } from "../../domain";

const { theme, toggleTheme } = useTheme();

const pressed = computed(() => theme.value === "light");
const label = computed(() =>
    theme.value === "light" ? site.themeToggle.toDark : site.themeToggle.toLight
);
const title = computed(() =>
    theme.value === "light" ? site.themeToggle.titleDark : site.themeToggle.titleLight
);
</script>

<template>
    <button
        type="button"
        class="theme-toggle"
        :aria-pressed="pressed"
        :aria-label="label"
        :title="title"
        @click="toggleTheme"
    >
        <!-- soleil : affiché en thème sombre (clic -> light) -->
        <svg class="theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="4.2"></circle>
            <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19"></path>
        </svg>
        <!-- lune : affichée en thème clair (clic -> dark) -->
        <svg class="theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.4 14.2A8.5 8.5 0 0 1 9.8 3.6a8.5 8.5 0 1 0 10.6 10.6Z"></path>
        </svg>
    </button>
</template>
