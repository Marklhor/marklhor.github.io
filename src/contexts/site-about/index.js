export const loadAboutPage = () => import("./ui/views/SiteAboutPage.vue");

export const routes = [
    {
        path: "/a-propos",
        name: "about",
        component: loadAboutPage,
        meta: { identity: true, title: "À propos" },
    },
];
