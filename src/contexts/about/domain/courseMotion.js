import impacts from "./PhiMotion-impacts.json";

export const courseMotion = Object.freeze({
    toggle: "Commandes des cubes",
    group: "Cubes du site de cours",
    play: "Décomposer",
    restore: "Recomposer",
    pause: "Pause",
    resume: "Reprendre",
    speed: "Vitesse",
    initialSpeed: impacts.speedPercent,
    min: 5,
    max: 100,
    step: 1,
});
