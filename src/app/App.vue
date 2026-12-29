<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { isNavigationFailure, NavigationFailureType, useRoute, useRouter } from "vue-router";
import { hasFooterDrawer } from "./footerRoutes";
import { FooterDrawer, NewsSheet, PageTransition, ProgressBar, SiteFooter, SiteHeader, ThemeToggle, useHeaderTucking } from "../core/ui";

/* Coquille de l'app (shared kernel). La variante de layout vient des meta
   de route : bare = home (header invisible, burger seul), identity = about. */
const route = useRoute();
const router = useRouter();
const headerRef = ref(null);
const footerRef = ref(null);
const transitionRef = ref(null);

const isBare = computed(() => route.meta.bare === true);
const showIdentity = computed(() => route.meta.identity === true);

useHeaderTucking(headerRef, isBare);

// Keep the outgoing page mounted until its drawer has finished closing.
const stopBeforeResolve = router.beforeResolve(async (to, from) => {
    await footerRef.value?.closeForNavigation();
    if (!from.matched.length || (to.meta.contentKey ?? to.path) === (from.meta.contentKey ?? from.path)) return;
    await transitionRef.value?.cover();
});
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

</script>

<template>
    <div class="shell" :class="{ 'shell--bare': isBare }">
        <PageTransition ref="transitionRef" />
        <ProgressBar />
        <SiteHeader ref="headerRef" :bare="isBare" :show-identity="showIdentity" @menu-open="footerRef?.closeForNavigation()" />
        <main id="contenu" class="page" :class="route.name" tabindex="-1">
            <router-view />
        </main>
        <FooterDrawer
            v-if="hasFooterDrawer(route)"
            ref="footerRef"
            :key="route.meta.contentKey ?? route.path"
            :layout="route.meta.footerLayout"
            :near-end-only="route.meta.footerNearEnd"
        />
        <SiteFooter v-else />
        <ThemeToggle />
    </div>
    <NewsSheet :paused="!route.matched.length || route.meta.pauseNews" />
</template>
