// Vite doit exclure les imports dynamiques avant la création des fichiers publics.

const unavailable = { redirect: { name: "home", query: {}, hash: "" } };

export const routes = [
    {
        path: "/ma-methode",
        ...(import.meta.env.DEV ? {
            name: "method",
            props: (route) => ({ demo: route.query.demo === "cube" }),
            component: () => import("./ui/views/MethodPage.vue"),
            meta: { identity: true, title: "Ma méthode de travail", footerNearEnd: true, pauseNews: true },
        } : unavailable),
    },
    {
        path: "/ma-methode/mission-07",
        ...(import.meta.env.DEV ? {
            name: "method-mission",
            component: () => import("./mission07/ui/MissionPage.vue"),
            meta: { identity: true, title: "Mission 07 · Conforme… vraiment ?", footerNearEnd: true, pauseNews: true },
        } : unavailable),
    },
];
