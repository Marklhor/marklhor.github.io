export const routes = [
    {
        path: "/ma-methode",
        name: "method",
        props: (route) => ({ demo: route.query.demo === "cube" }),
        component: () => import("./ui/views/MethodPage.vue"),
        meta: { identity: true, title: "Ma méthode de travail", footerNearEnd: true },
    },
];
