export const routes = [
    {
        path: "/ma-methode",
        name: "method",
        props: (route) => ({ demo: route.query.demo === "cube" }),
        component: () => import("./ui/views/MethodPage.vue"),
        meta: { identity: true, title: "Ma méthode de travail", footerNearEnd: true, pauseNews: true },
    },
    {
        path: "/ma-methode/mission-07",
        name: "method-mission",
        component: () => import("./mission07/ui/MissionPage.vue"),
        meta: { identity: true, title: "Mission 07 · Conforme… vraiment ?", footerNearEnd: true, pauseNews: true },
    },
];
