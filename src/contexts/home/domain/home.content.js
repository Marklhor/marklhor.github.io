/* ==========================================================================
   BOUNDED CONTEXT : HOME — données de contenu (domaine).
   ========================================================================== */

export const motionControls = Object.freeze({
    label: "Technologies, industrie et formation",
    game: "Jeu libre",
    draw: "Jeu libre · Dessiner avec les cubes",
    wait: "Lecture automatique en attente, gestes disponibles",
    reset: "Appui long ou touche Début pour réinitialiser",
    pause: "Suspendre l’animation",
    play: "Relancer l’animation",
});

export const pitch =
    "Chef de projet chez ARCESI, j’associe l’ingénierie industrielle au développement d’applications. " +
    "Après un accident du travail, j’ai obtenu mon titre de " +
    "Concepteur Développeur d’applications en 2024.";

/* Icônes de la rangée animée. */
export const techIcons = [
    { src: "/assets/img/linkedin.svg", alt: "LinkedIn" },
    { src: "/assets/img/pn-factory.svg", lightSrc: "/assets/img/pn-factory-light.svg", alt: "Production industrielle" },
    { src: "/assets/img/github.svg", alt: "GitHub" },
    { src: "/assets/img/chatgpt.svg", alt: "ChatGPT", effect: "spiral" },
    { src: "/assets/img/pn-airplane.svg", lightSrc: "/assets/img/pn-airplane-light.svg", alt: "Avion" },
    { src: "/assets/img/claude.svg", alt: "Claude", effect: "radial" },
    { src: "/assets/img/pn-excavator.svg", alt: "Pelle hydraulique" },
    { src: "/assets/img/html.svg", alt: "HTML" },
    { src: "/assets/img/pn-carton.svg", lightSrc: "/assets/img/pn-carton-light.svg", alt: "Cartonnage" },
    { src: "/assets/img/css.svg", alt: "CSS" },
    { src: "/assets/img/javascript.svg", alt: "JavaScript" },
    { src: "/assets/img/pn-turbine.svg", lightSrc: "/assets/img/pn-turbine-light.svg", alt: "Turbine" },
    { src: "/assets/img/php.svg", alt: "PHP" },
    { src: "/assets/img/sql.svg", alt: "SQL" },
    { src: "/assets/img/pn-mobile-crane.svg", alt: "Grue mobile" },
    { src: "/assets/img/pn-robot.svg", lightSrc: "/assets/img/pn-robot-light.svg", alt: "Robotique et intelligence artificielle" },
    { src: "/assets/img/uml.svg", alt: "UML" },
    { src: "/assets/img/pn-toolbox.svg", lightSrc: "/assets/img/pn-toolbox-light.svg", alt: "Outillage industriel" },
    { src: "/assets/img/laravel.svg", alt: "Laravel" },
    { src: "/assets/img/csharp.svg", alt: "C#" },
    { src: "/assets/img/pn-wheel-loader.svg", alt: "Chargeuse sur pneus" },
    { src: "/assets/img/pn-truck.svg", lightSrc: "/assets/img/pn-truck-light.svg", alt: "Camion" },
    { src: "/assets/img/microsoft-dotnet-framework.svg", alt: "Microsoft .NET framework" },
    { src: "/assets/img/vscode.svg", alt: "VS Code" },
    { src: "/assets/img/pn-graduation.svg", lightSrc: "/assets/img/pn-graduation-light.svg", alt: "Diplôme" },
    { src: "/assets/img/pn-forklift.svg", alt: "Chariot élévateur" },
    { src: "/assets/img/visual-studio.svg", alt: "Visual Studio" },
    { src: "/assets/img/figma.svg", alt: "Figma" },
    { src: "/assets/img/pn-van.svg", lightSrc: "/assets/img/pn-van-light.svg", alt: "Véhicule utilitaire" },
    { src: "/assets/img/ms-office.svg", alt: "MS Office" },
    { src: "/assets/img/pn-requirements.svg", lightSrc: "/assets/img/pn-requirements-light.svg", alt: "Cahier des charges" },
    { src: "/assets/img/pn-dump-truck.svg", alt: "Tombereau" },
    { src: "/assets/img/mistral.svg", alt: "Mistral Vibe (Le Chat)", effect: "steps" },
    { src: "/assets/img/pn-books.svg", lightSrc: "/assets/img/pn-books-light.svg", alt: "Formation continue" },
    { src: "/assets/img/gemini.svg", alt: "Gemini", effect: "prism" },
    { src: "/assets/img/pn-set-square.svg", lightSrc: "/assets/img/pn-set-square-light.svg", alt: "Dessin industriel" },
    { src: "/assets/img/githubcopilot.svg", alt: "GitHub Copilot", effect: "float" },
    { src: "/assets/img/pn-road-roller.svg", alt: "Compacteur" },
    { src: "/assets/img/pn-folders.svg", lightSrc: "/assets/img/pn-folders-light.svg", alt: "Gestion documentaire" },
    { src: "/assets/img/pn-indicators.svg", lightSrc: "/assets/img/pn-indicators-light.svg", alt: "Indicateurs de performance" },
];
