/* ==========================================================================
   CORE (shared kernel) — API publique de la couche UI :
   composants transverses + composables réutilisables par tous les contextes.
   ========================================================================== */

export { vFirstScreen } from "./directives/firstScreen";

/* Composants */
export { default as NewsSheet } from "./components/NewsSheet.vue";
export { default as ReportLink } from "./components/ReportLink.vue";
export { default as MarklhorActionButton } from "./components/MarklhorActionButton.vue";
export { default as BackToTop } from "./components/BackToTop.vue";
export { default as ProgressBar } from "./components/ProgressBar.vue";
export { default as PageTransition } from "./components/PageTransition.vue";
export { default as SiteFooter } from "./components/SiteFooter.vue";
export { default as FooterDrawer } from "./components/FooterDrawer.vue";
export { default as SiteHeader } from "./components/SiteHeader.vue";
export { default as SiteIdentity } from "./components/SiteIdentity.vue";
export { default as SiteMenu } from "./components/SiteMenu.vue";
export { default as ThemeToggle } from "./components/ThemeToggle.vue";

/* Composables */
export { useBackToTop } from "./composables/useBackToTop";
export { useHeaderTucking } from "./composables/useHeaderTucking";
export { useMediaQuery } from "./composables/useMediaQuery";
export { useReadingProgress } from "./composables/useReadingProgress";
export { useReveal } from "./composables/useReveal";
export { useTheme } from "./composables/useTheme";
