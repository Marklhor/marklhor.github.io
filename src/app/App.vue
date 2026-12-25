<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { isNavigationFailure, NavigationFailureType, useRoute, useRouter } from "vue-router";
import { hasFooterDrawer } from "./footerRoutes";
import { ProgressBar, SiteFooter, SiteHeader, ThemeToggle } from "../core/ui";
import { useHeaderTucking } from "../core/ui";
import { HomeFooter } from "../contexts/home";

/* Coquille de l'app (shared kernel). La variante de layout vient des meta
   de route : bare = home (header invisible, burger seul), identity = about. */
const route = useRoute();
const router = useRouter();
const headerRef = ref(null);
const footerRef = ref(null);

const isBare = computed(() => route.meta.bare === true);
const isHome = computed(() => route.name === "home");
const isParcours = computed(() => route.name === "parcours" || (route.name === "about" && route.query.section === "contenu"));
const showIdentity = computed(() => route.meta.identity === true);

useHeaderTucking(headerRef, isBare);

// Keep the outgoing page mounted until its drawer has finished closing.
const stopBeforeResolve = router.beforeResolve(() => footerRef.value?.closeForNavigation());
const stopAfterEach = router.afterEach((_to, _from, failure) => {
    // Vue Router skips navigation guards for a link to the current URL.
    if (isNavigationFailure(failure, NavigationFailureType.duplicated)) {
        footerRef.value?.closeForNavigation();
    }
});
onBeforeUnmount(() => {
    stopBeforeResolve();
    stopAfterEach();
});

const shellClass = computed(() => (isBare.value ? "shell shell--home" : "shell shell--about"));
</script>

<template>
    <div :class="shellClass">
        <ProgressBar />
        <SiteHeader ref="headerRef" :bare="isBare" :show-identity="showIdentity" @menu-open="footerRef?.closeForNavigation()" />
        <main id="contenu" class="page" :class="route.name" tabindex="-1">
            <router-view />
        </main>
        <HomeFooter
            v-if="hasFooterDrawer(route)"
            ref="footerRef"
            :key="isParcours ? 'parcours' : route.path"
            :overlay="!isHome"
            :near-end-only="isParcours || route.name === 'cv'"
        />
        <SiteFooter v-else />
        <ThemeToggle />
    </div>
</template>
