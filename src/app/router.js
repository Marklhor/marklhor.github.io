import { createRouter, createWebHashHistory } from "vue-router";
import { hasFooterDrawer } from "./footerRoutes";

import { routes as homeRoutes } from "../contexts/home";
import { routes as aboutRoutes } from "../contexts/site-about";
import { routes as parcoursRoutes } from "../contexts/about";
import { routes as legalRoutes } from "../contexts/legal";
import { routes as cvRoutes } from "../contexts/cv";
import { routes as githubRoutes } from "../contexts/github";
import { routes as methodRoutes } from "../contexts/method";

import { pageMetadata } from "../core/domain";

/* Le router ne connaît que les routes publiques des bounded contexts
   (voir ARCHITECTURE.md — context map). */
const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        ...homeRoutes,
        ...parcoursRoutes,
        ...aboutRoutes.map(route => ({ ...route, component: () => import("./AboutEntry.vue") })),
        ...methodRoutes,
        ...legalRoutes,
        ...cvRoutes,
        ...githubRoutes,
    ],
    scrollBehavior: (to, from, savedPosition) => {
        // Do not animate the new page through the previous page's scroll offset.
        const instant = hasFooterDrawer(from) && hasFooterDrawer(to);
        // Une section explicite prime sur la position mémorisée au rechargement.
        if (to.path === "/mon-parcours" && to.query.section) return false;
        if (savedPosition) return instant ? { ...savedPosition, behavior: "instant" } : savedPosition;
        if (to.path === from.path) return false;
        return instant ? { top: 0, behavior: "instant" } : { top: 0 };
    },
});

router.beforeEach((to) => {
    if (to.path === "/a-propos" && to.query.section === "contenu") {
        // The historical URL displays the parcours and inherits its layout.
        Object.assign(to.meta, router.resolve("/mon-parcours").meta, { contentKey: "contenu" });
    } else if (to.path === "/a-propos" && to.query.section) {
        return { path: "/mon-parcours", query: to.query, hash: to.hash, replace: true };
    }
});

router.afterEach((to) => {
    document.title = pageMetadata(to.meta.title).title;
});

export default router;
