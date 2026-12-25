export const routes = [
    {
        path: "/cv",
        name: "cv",
        component: () => import("./ui/views/CvPage.vue"),
        meta: { identity: true, title: "CV professionnel", footerNearEnd: true },
    },
];
