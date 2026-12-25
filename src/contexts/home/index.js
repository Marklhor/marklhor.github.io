/* ==========================================================================
   BOUNDED CONTEXT : HOME — API publique du contexte.
   Le router de l'app compose les routes de chaque contexte (context map).
   meta.bare : header invisible (home) — seul le burger flotte, sans fond.
   ========================================================================== */
import { homeFooterLayout } from "./ui/homeFooterLayout";

export const routes = [
    {
        path: "/",
        name: "home",
        component: () => import("./ui/views/HomePage.vue"),
        meta: { bare: true, footerLayout: homeFooterLayout },
    },
];
