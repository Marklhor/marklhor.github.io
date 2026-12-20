export const routes = [
    {
        path: "/github",
        name: "github",
        component: () => import("./ui/views/GitHubPage.vue"),
        meta: { identity: true, title: "Mes dépôts GitHub" },
    },
];
