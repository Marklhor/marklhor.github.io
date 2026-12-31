import manifest from "../../../package.json" with { type: "json" };
import { methodAvailable } from "./methodAvailability.js";
/* ==========================================================================
   CORE (shared kernel) — DOMAINE transverse du site.
   Tout le contenu « site-wide » vit ici (jamais en dur dans les composants) :
   identité, menu, footer, libellés d'accessibilité des contrôles du kernel.
   Fichier 100% données, sans aucune dépendance UI -> testable isolément.
   ========================================================================== */

export const cdaReports = {
    laravel: { href: "/rapports/2isa-jalon-1.pdf", title: "Projet fil rouge 2ISA", label: "Jalon 1 · Laravel (PDF)" },
    winForms: { href: "/rapports/2isa-jalon-2.pdf", title: "Projet fil rouge 2ISA", label: "Jalon 2 · WinForms et API REST (PDF)" },
};

export const nticoReport = {
    title: "Stage chez Ntico – 2024",
    href: "/rapports/stage-ntico-2024-v3-1.pdf",
    label: "Consulter le rapport anonymisé (PDF)",
};

const methodLinks = methodAvailable ? [{ label: "Ma méthode de travail", to: "/ma-methode" }] : [];

export const site = {
    /* Identité publique commune au HTML statique et aux titres des routes. */
    title: "Patrick Nardi · Marklhor",
    url: "https://marklhor.github.io/",
    description: "Patrick Nardi, chef de projets industriels et concepteur développeur d’applications. Découvrez mon parcours, mes compétences et mes projets.",

    identity: {
        name: "Patrick Nardi",
        /* Ligne compacte affichée dans la nav du header (toutes tailles). */
        header: { role: "Dev Indus IA", tag: "RQTH" },
        /* Sous-titre complet (hero de la home, slot par défaut de SiteIdentity).
           Une ligne = { role, href?, rest? } ou { tag }. */
        full: [
            { role: "Concepteur Développeur", href: "/mon-parcours", rest: "d'applications <>" },
            { role: "Chef de projet", rest: "en acquisition de moyens industriels" },
            { tag: "RQTH" },
        ],
    },

    menu: {
        ariaLabel: "Navigation principale",
        install: "Installer l’application",
        installHelp: "Aide à l’installation",
        burger: { open: "Ouvrir le menu", close: "Fermer le menu" },
        items: [
            { label: "Accueil", to: "/" },
            { label: "Mon parcours", to: "/mon-parcours" },
            ...methodLinks,
            { label: "Mon CV", to: "/cv" },
            { label: "À propos", to: "/a-propos" },
            { label: "LinkedIn", href: "https://www.linkedin.com/in/patricknardidev/" },
            { label: "Mes cours", href: "https://timmyweatherhead.github.io/site-cours/" },
            { label: "GitHub", to: "/github" },
        ],
    },

    footer: {
        version: `v${manifest.version} · Cube de foudre`,
        owner: "Patrick Nardi",
        signature: "Marklhor",
        animateCube: "Animer le cube de Marklhor",
        description: "Ingénierie & développement",
        label: "Pied de page",
        show: "Afficher le pied de page",
        hide: "Masquer le pied de page",
        navigationLabel: "Navigation du pied de page",
        indexLabel: "Index du site",
        indexSignature: "PN · Marklhor",
        newTabLabel: "nouvel onglet",
        legalLink: { label: "Mentions légales", to: "/mentions-legales" },
        groups: [
            {
                number: "01",
                title: "Navigation",
                links: [
                    { label: "Accueil", to: "/" },
                    { label: "À propos", to: "/a-propos" },
                    { label: "Mon parcours", to: "/mon-parcours" },
                    ...methodLinks,
                    { label: "Mon CV", to: "/cv" },
                    { label: "Recommandations", to: { path: "/mon-parcours", query: { section: "recommandations" } } },
                ],
            },
            {
                number: "02",
                title: "Projets",
                links: [
                    { label: "Site de cours Timmy", href: "https://timmyweatherhead.github.io/site-cours/" },
                    { label: "PhiMotion", to: { path: "/github", query: { projet: "Marklhor/PhiMotion" } } },
                ],
            },
            {
                number: "03",
                title: "Contact & sources",
                links: [
                    { label: "LinkedIn", href: "https://www.linkedin.com/in/patricknardidev/" },
                    { label: "GitHub", to: "/github" },
                ],
            },
        ],
    },

    backToTop: { label: "Remonter en haut de la page", text: "Retour en haut" },

    themeToggle: {
        toLight: "Passer au thème clair",
        toDark: "Passer au thème sombre",
        titleLight: "Thème clair",
        titleDark: "Thème sombre",
    },
};
