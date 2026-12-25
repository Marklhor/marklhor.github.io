/* ==========================================================================
   BOUNDED CONTEXT : PARCOURS — API publique du contexte.
   meta.identity : identité animée affichée dans la navigation.
   ========================================================================== */
export const loadParcoursPage = () => import("./ui/views/AboutPage.vue");

export const routes = [
    {
        path: "/mon-parcours",
        name: "parcours",
        component: loadParcoursPage,
        meta: { identity: true, title: "Mon parcours", footerNearEnd: true },
    },
];
