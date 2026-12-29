import snapshots from "./github.repositories.json";
import { cdaReports, nticoReport } from "../../../core/domain";

export const githubAccounts = [
    { id: "Marklhor", label: "Marklhor", url: "https://github.com/Marklhor?tab=repositories" },
    { id: "TimmyWeatherhead", label: "TimmyWeatherhead", url: "https://github.com/TimmyWeatherhead?tab=repositories" },
];

export const githubDomains = [
    { id: "web", label: "Web" },
    { id: "applications", label: "Applications" },
    { id: "animation", label: "Animation" },
    { id: "pedagogie", label: "Pédagogie" },
    { id: "data", label: "Données" },
    { id: "securite", label: "Sécurité" },
    { id: "documentation", label: "Documentation" },
    { id: "outils", label: "Outils" },
    { id: "autres", label: "Autres" },
];

export const githubPage = {
    title: "Mes dépôts GitHub",
    introduction: "Retrouvez mes projets, outils et ressources dans leurs différents espaces GitHub.",
    domainLabel: "Domaine",
    accountLabel: "Espace GitHub",
    allDomains: "Tous les domaines",
    allAccounts: "Tous les espaces",
    searchLabel: "Rechercher un dépôt",
    searchPlaceholder: "Nom, technologie ou projet",
    forksLabel: "Inclure les forks",
    forkBadge: "Fork",
    archivedBadge: "Archivé",
    repositoryAction: "Voir le dépôt",
    zipAction: "ZIP complet",
    siteAction: "Voir le site",
    profileAction: "Voir cet espace",
    clearAction: "Effacer les filtres",
    selectedLabel: "Dépôt sélectionné",
    clearSelection: "Voir tous les dépôts",
    moreAction: "Afficher davantage",
    empty: "Aucun dépôt ne correspond à ces filtres.",
    resultLabel: "Résultats",
    branchLabel: "Branche",
    zipNote: "Le ZIP contient les fichiers de la branche indiquée.",
    snapshotNote: "Catalogue des dépôts publics. Les informations sont actualisées lors de sa mise à jour.",
    externalLabel: "nouvel onglet",
};

// Les catégories et les textes restent éditoriaux. La synchronisation ne les remplace jamais.
const editorial = {
    "marklhor.github.io": ["web", "Site PN", "Portfolio personnel et présentation du parcours."],
    "pn_portfolio": ["web", "Portfolio historique", "Première version du portfolio en technologies web."],
    "site-cours": ["pedagogie", "Site de cours", "Ressources de révision organisées par matière."],
    "cours": ["pedagogie", "Cours", "Collection de cours et ressources pédagogiques."],
    "timmyweatherhead.github.io": ["web", "Site Timmy Weatherhead", "Site associé à l’identité Timmy Weatherhead."],
    "2isa2022_projet_fil_rouge_jalon1_appli_laravel": [
        "web", "Suivi des incidents avec Laravel · 2ISA · 2023",
        "Pour le premier jalon du projet fil rouge à 2ISA, j’ai développé un portail en PHP avec Laravel. Les utilisateurs y signalent une panne et échangent avec le service informatique dans un même ticket jusqu’à sa clôture.",
    ],
    "2isa2022_projet_fil_rouge_jalon2_winforms_apirest": [
        "applications", "Gestion du parc informatique avec WinForms et API REST · 2ISA · 2024",
        "Pour le second jalon du projet fil rouge à 2ISA, j’ai développé en C# une application Windows reliée à une API REST .NET 8. Selon leurs droits, les agents du service informatique peuvent consulter le parc ou gérer les équipements et leurs contrats de maintenance.",
    ],
    "cig_death_first_search_ep2_solution": ["applications", "Death First Search", "Solution C# d’un exercice de programmation."],
    "simplon-powerbi-projet01": [
        "data",
        "Régularité des TGV · Analyse de performance sous Power BI",
        "Conception d’un tableau de bord interactif dédié à l’analyse de la ponctualité des TGV. Étude des annulations, des retards et de leurs causes à partir de données ferroviaires nationales et internationales couvrant la période 2018–2024.",
    ],
    "2isa_correctionexosphpcda7": ["pedagogie", "Corrections PHP", "Corrections d’exercices PHP."],
    "2isa_css_sylvain": ["pedagogie", "Exercices CSS", "Exercices de mise en forme web."],
    "2isa_tpobjet_cours_cda7": ["pedagogie", "Travaux pratiques objet", "Cours et corrections de programmation orientée objet."],
    "5-stars-rate": ["web", "Notation cinq étoiles", "Composant de notation en HTML, CSS et JavaScript."],
    "8264046-construisez-un-site-web-a-l-aide-du-framework-symfony7": ["web", "Site web Symfony 7", "Exercices de développement avec Symfony."],
    "dotnet-maui-application": ["applications", ".NET MAUI · Application", "Exemple d’application multiplateforme."],
    "dotnet-maui-sqlite": ["applications", ".NET MAUI · SQLite", "Application multiplateforme avec stockage SQLite."],
    "dotnet-maui-workshop": ["pedagogie", "Atelier .NET MAUI", "Support d’atelier sur le développement multiplateforme."],
    "figma": ["pedagogie", "Figma", "Cours et exercices de maquettage."],
    "larafortify": ["securite", "Laravel Fortify", "Exemple d’authentification avec Fortify."],
    "laravel": ["web", "Laravel", "Dépôt du framework web Laravel."],
    "m7bookapi": ["applications", "M7Book API", "Exemple d’injection de dépendances dans une API C#."],
    "mini-projet-conflit": ["outils", "Mini-projet conflits", "Exercice de gestion des conflits de version."],
    "net8_vuejs_vite": ["web", ".NET 8 · Vue.js · Vite", "Application web associant .NET et Vue.js."],
    "openclassrooms_api_hr-association": ["applications", "API HR Association", "Projet pédagogique de développement d’API."],
    "openclassroom_fastjson": ["applications", "Fastjson", "Dépôt consacré à la bibliothèque Java Fastjson."],
    "openclassroom_oc-install-ide-cours": ["pedagogie", "Environnement Java", "Support de cours sur l’installation d’un environnement Java."],
    "openclassroom_simplifiez-le-developpement-dapplications-java-avec-spring": ["pedagogie", "Java et Spring", "Code associé à un cours sur Spring."],
    "opensourceapp_switchtoopen": ["outils", "SwitchToOpen", "Projet lié aux logiciels libres."],
    "postcss": ["pedagogie", "Cours PostCSS", "Ressources sur la transformation des feuilles de style."],
    "python-streamlit-navigation-bar": ["web", "Navigation Streamlit", "Composant de navigation pour Streamlit."],
    "raccourcisvscode": ["outils", "Raccourcis VS Code", "Aide-mémoire des raccourcis de l’éditeur."],
    "simplon---secureconnect-streamlit": ["securite", "SecureConnect", "Projet de formation réalisé avec Streamlit."],
    "simplon--projet-sqlalchemy": ["data", "Projet SQLAlchemy", "Projet de formation autour de SQLAlchemy."],
    "simplon_devia2023": ["data", "Simplon DEVIA 2023", "Travaux de formation en développement et intelligence artificielle."],
    "simplon_ex_pendu": ["applications", "Jeu du pendu", "Exercice de programmation du jeu du pendu."],
    "simplon_morpion_alexis": ["applications", "Jeu du morpion", "Exercice de programmation du morpion."],
    "simplon_streamlit": ["data", "Travaux Streamlit", "Travaux pratiques autour de Streamlit."],
    "simplon_tp_caesar": ["securite", "Exercice César", "Travaux pratiques sur le chiffrement de César."],
    "simplon_voitures_occasion": ["data", "Prédiction des prix automobiles", "Projet de prédiction du prix de voitures d’occasion."],
    "translated-content": ["documentation", "Contenu traduit MDN", "Dépôt de traductions de la documentation MDN."],
    "websecbiblio": ["securite", "Bibliographie WebSec", "Bibliographie sur la sécurité web."],
};

const siteUrls = {
    "Marklhor/marklhor.github.io": "https://marklhor.github.io/",
    "TimmyWeatherhead/site-cours": "https://timmyweatherhead.github.io/site-cours/",
};

// Les deux jalons se suivent dans l’ordre de réalisation, quel que soit leur titre.
const cdaProjects = new Map([
    ["Marklhor/2isa2022_Projet_fil_rouge_Jalon1_Appli_Laravel", cdaReports.laravel.href],
    ["Marklhor/2isa2022_Projet_fil_rouge_Jalon2_WinForms_APIREST", cdaReports.winForms.href],
]);

const phiMotion = {
    id: "Marklhor/PhiMotion", owner: "Marklhor", name: "PhiMotion", domain: "animation", language: "JavaScript",
    title: "PhiMotion",
    description: "J’ai développé ce moteur d’animation dans un dépôt privé. Sur l’accueil et dans Mon parcours, activez le jeu libre avec le bouton en forme de cube. Les cubes suivent vos gestes au doigt ou à la souris.",
    demos: [
        { to: "/", label: "Jouer sur l’accueil" },
        { to: "/mon-parcours", label: "Jouer dans Mon parcours" },
    ],
};

const featured = [
    "Marklhor/marklhor.github.io",
    phiMotion.id,
    "TimmyWeatherhead/site-cours",
];

const priority = [...featured, ...cdaProjects.keys()];
const rank = (id) => priority.includes(id) ? priority.indexOf(id) : priority.length;
const encodePath = (path) => path.split("/").map(encodeURIComponent).join("/");

export function makeRepository(snapshot) {
    const { owner, name, branch, fork, archived, language } = snapshot;
    const id = owner + "/" + name;
    const [domain, title, description] = editorial[name.toLowerCase()]
        || ["autres", name, ""];
    const url = "https://github.com/" + encodeURIComponent(owner) + "/" + encodeURIComponent(name);
    const branchPath = encodePath(branch);
    return {
        id, owner, name, branch, fork, archived, language, domain, title, description, url,
        zipUrl: url + "/archive/refs/heads/" + branchPath + ".zip",
        siteUrl: siteUrls[id] || null,
        report: cdaProjects.has(id) ? { href: cdaProjects.get(id), title, label: "Consulter le rapport (PDF)" } : null,
    };
}

// Les fiches masquées restent exclues après une synchronisation du catalogue.
const hiddenRepositories = new Set(["marklhor/simplon-powerbi-projet01"]);
const visibleSnapshots = snapshots.filter(({ owner, name }) =>
    name.toLowerCase() !== phiMotion.name.toLowerCase() && !hiddenRepositories.has((owner + "/" + name).toLowerCase())
);

export const repositories = visibleSnapshots.map(makeRepository).sort((a, b) => {
    return rank(a.id) - rank(b.id) || a.title.localeCompare(b.title, "fr") || a.owner.localeCompare(b.owner);
});

const featuredProjects = [phiMotion, ...repositories.filter(repo => featured.includes(repo.id))];

// Les projets privés restent visibles sans proposer de téléchargement du dépôt.
export const catalogue = [
    ...featuredProjects.sort((a, b) => rank(a.id) - rank(b.id)),
    {
        id: "stage-ntico-2024",
        domain: "applications",
        title: "Application web full-stack · Ntico · 2024",
        report: nticoReport,
        description: "Lors de mon stage de fin de formation CDA, j’ai conçu et développé une application web associant une interface Vue.js à une API REST Java Spring Boot, selon une démarche itérative d’amélioration continue.",
    },
    ...repositories.filter(repo => !featured.includes(repo.id)),
];

export function normalizeSearch(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function filterRepositories(items, { domain = "all", account = "all", search = "", includeForks = false, project = "" } = {}) {
    const terms = normalizeSearch(search).split(/\s+/).filter(Boolean);
    return items.filter((item) => {
        if (project) return item.id === project;
        if (!includeForks && item.fork) return false;
        if (domain !== "all" && item.domain !== domain) return false;
        if (account !== "all" && item.owner !== account) return false;
        const label = githubDomains.find((entry) => entry.id === item.domain)?.label;
        const text = normalizeSearch([item.id, item.title, item.description, item.language, label].join(" "));
        return terms.every((term) => text.includes(term));
    });
}
