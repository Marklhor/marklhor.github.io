export const routes = [
    {
        path: "/mentions-legales",
        name: "legal",
        component: () => import("./ui/views/LegalPage.vue"),
        meta: { identity: true, title: "Mentions légales" },
    },
];
