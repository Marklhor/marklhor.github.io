// Changer app pour une évolution globale, revision pour la seule annonce concernée.
// Conserver les identifiants et les types d’une publication à l’autre.
export const news = {
    app: "marklhor-1",
    types: {
        feature: { added: "Nouveauté", updated: "Fonction mise à jour" },
        improvement: { added: "Amélioration", updated: "Amélioration" },
    },
    words: {
        visitIntro: "Ce qui a changé depuis votre dernière visite",
        updateIntro: "Une nouvelle version de Marklhor est disponible.",
        appChanged: "L’application a été mise à jour.",
        failedIntro: "L’ancienne version est toujours affichée. Voici comment relancer Marklhor.",
        help: [
            { where: "Sur iPhone ou iPad", how: "fermez Marklhor dans le sélecteur d’applications, puis rouvrez-la." },
            { where: "Sur Android", how: "fermez Marklhor dans les applications récentes, puis rouvrez-la." },
            { where: "Sur ordinateur", how: "fermez la fenêtre de Marklhor, puis rouvrez-la." },
        ],
    },
    items: [
        {
            id: "installation", type: "feature", path: "/", revision: "1",
            title: "Marklhor s’installe sur votre appareil",
        },
        {
            id: "aide-installation", type: "improvement", path: "/", revision: "1",
            title: "Une aide à l’installation adaptée à votre navigateur",
        },
        {
            id: "recommandations", type: "improvement", path: "/mon-parcours", revision: "1",
            title: "Des recommandations plus agréables à parcourir",
        },
        {
            id: "liens-parcours", type: "improvement", path: "/mon-parcours", revision: "1",
            title: "Les liens vers mes formations et expériences ont été actualisés",
        },
    ],
};
