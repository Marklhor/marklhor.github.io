/* ==========================================================================
   BOUNDED CONTEXT : PARCOURS — API publique du contexte.
   meta.identity : identité animée affichée dans la navigation.
   ========================================================================== */
export function loadParcoursPage() {
    // Charger la police du récit en parallèle du module, sans bloquer la navigation.
    document.fonts?.load?.('16px "IBM Plex Sans"').catch(() => {});
    return import("./ui/views/AboutPage.vue");
}

export const routes = [
    {
        path: "/mon-parcours",
        name: "parcours",
        component: loadParcoursPage,
        meta: { identity: true, title: "Mon parcours", footerNearEnd: true },
    },
];
