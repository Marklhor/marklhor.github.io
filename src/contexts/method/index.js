export const routes = [
    {
        path: "/ma-methode",
        name: "method",
        component: () => import("./ui/views/MethodPage.vue"),
        meta: { identity: true, title: "Ma méthode de travail", footerNearEnd: true },
    },
];
