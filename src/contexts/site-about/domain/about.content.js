import { cdaReports, nticoReport } from "../../../core/domain/site.content.js";

export const siteAbout = {
    title: "À propos",
    introduction: "Chez ARCESI, je pilote l’acquisition de moyens industriels pour l’aéronautique et je développe les outils de mon équipe.",
    steps: [
        { period: "1999 – 2007", title: "Renault", image: "car", text: "J’ai supervisé les essais de la sellerie du Kangoo.", summary: "Essais de la sellerie du Kangoo." },
        { period: "2008 – 2017", title: "Smurfit Kappa", image: "carton", text: "Responsable méthodes, j’ai automatisé la préparation des dossiers de production.", summary: "Automatisation des dossiers de production." },
        { period: "2022 – 2024", title: "2ISA et Ntico", image: "graduation", text: "J’ai obtenu le titre de concepteur développeur d’applications après un stage en développement web chez Ntico.", summary: "Formation de développeur d’applications et stage web." },
    ],
    signatureInfo: {
        title: "La signature Marklhor",
        text: "J’ai choisi Marklhor comme pseudonyme lors de mes premiers échanges en ligne. Aujourd’hui, je signe mes projets personnels de ce nom.",
    },
    projectsTitle: "Mes réalisations",
    projects: [
        {
            title: "Du signalement d’une panne à la gestion du parc",
            text: "Pour mon projet fil rouge à 2ISA, j’ai créé un portail de suivi des incidents avec Laravel, puis une application Windows reliée à une API REST .NET pour gérer les équipements et les contrats de maintenance.",
            reports: [cdaReports.laravel, cdaReports.winForms],
        },
        {
            title: "Une application web chez Ntico",
            text: "Pendant mon stage, j’ai fait évoluer ensemble l’interface Vue.js et l’API REST Java Spring Boot. Dans mon rapport, j’explique comment je passe du besoin aux tests, puis aux corrections, en suivant le cycle PDCA.",
            reports: [nticoReport],
        },
        {
            title: "Site de cours",
            text: "J’ai créé ce site pour partager mes supports de cours et de révision. Timmy Weatherhead est le nom que j’ai donné au lecteur qui vient y chercher une explication.",
            action: "Voir les cours",
            href: "https://timmyweatherhead.github.io/site-cours/",
        },
        {
            title: "PhiMotion",
            text: "Avec PhiMotion, j’explore le mouvement des cubes et les compositions inspirées de la suite de Fibonacci. Sur l’accueil, vous pouvez manipuler les icônes et les voir se recomposer.",
            action: "Voir le dépôt PhiMotion",
            to: { path: "/github", query: { projet: "Marklhor/PhiMotion" } },
        },
    ],
    contactTitle: "Contact",
    catalogueLabel: "Voir mes projets sur GitHub",
    contactLabel: "Me retrouver sur LinkedIn",
    contactHref: "https://www.linkedin.com/in/patricknardidev/",
    journeyLabel: "Découvrir mon parcours",
    cvLabel: "Consulter mon CV",
};
