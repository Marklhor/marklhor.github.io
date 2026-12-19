<script setup>
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { ProgressBar, SiteFooter, SiteHeader, ThemeToggle } from "../core/ui";
import { useHeaderTucking } from "../core/ui";
import { HomeFooter } from "../contexts/home";

/* Coquille de l'app (shared kernel). La variante de layout vient des meta
   de route : bare = home (header invisible, burger seul), identity = about. */
const route = useRoute();
const headerRef = ref(null);

const isBare = computed(() => route.meta.bare === true);
const isHome = computed(() => route.name === "home");
const showIdentity = computed(() => route.meta.identity === true);

useHeaderTucking(headerRef, isBare);

const shellClass = computed(() => (isBare.value ? "shell shell--home" : "shell shell--about"));
</script>

<template>
    <div :class="shellClass">
        <ProgressBar />
        <SiteHeader ref="headerRef" :bare="isBare" :show-identity="showIdentity" />
        <main id="contenu" class="page" :class="route.name" tabindex="-1">
            <router-view />
        </main>
        <HomeFooter v-if="isHome" />
        <SiteFooter v-else />
        <ThemeToggle />
    </div>
</template>
