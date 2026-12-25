/* ==========================================================================
   BOUNDED CONTEXT : ABOUT — données de contenu (domaine « parcours »).
   Chaque chapitre = { logo, title, span, blocks[] } où un bloc est :
   { type: "p", text } | { type: "citation", text } | { type: "images", items: [{src, alt}] }
   La timeline = { type: "school"|"entreprise"|"rqth", title, href?, lines[], img? }
   ========================================================================== */

export const intro = {
    title: "Mon parcours",
    storyTitle: "Étapes du parcours",
    paragraphs: [
        "Au fil de ma carrière, je suis passé de dessinateur industriel à mes débuts à responsable Méthodes, pour arriver aujourd'hui au pilotage de projets industriels et au développement informatique.",
        "C'est chez Renault que ma carrière a pris une nouvelle dimension : j'y ai développé une double compétence en gestion de projets et analyse fonctionnelle, complétée par la création d'outils bureautiques performants sur la suite MS Office.",
        "Ces huit années chez Renault m'ont permis de collaborer étroitement avec de nombreux services, de la sellerie aux usines de production à travers le monde : cahiers des charges, réunions interservices, essais en Allemagne.",
        "En 2008, j'ai rejoint Smurfit Kappa à Marseille comme Responsable Méthodes, où j'ai automatisé les processus de lancement en production avec les outils internes.",
        "À la suite d'un accident du travail survenu en 2009 et d'une reconnaissance en qualité de travailleur handicapé (RQTH), j'ai choisi de faire de cette étape un tremplin en me réorientant vers un domaine qui me passionne : le développement informatique.",
        "Concrétisant ma reconversion dans le développement informatique entamée en 2022, j'ai obtenu le titre de Concepteur Développeur d'Applications (RNCP niveau 6) en 2024. Souhaitant suivre les avancées de la tech, j'ai ensuite poursuivi mon parcours en intégrant la formation IA Microsoft by Simplon.",
        "C'est en pleine formation IA Microsoft by Simplon que, fin 2024, l'ESN ARCESI m'a proposé un poste de chef de projet en acquisition de moyens industriels pour l'industrie aéronautique, et chargé du développement des outils informatiques de l'équipe prestataire dont je fais partie, un emploi que j'occupe toujours aujourd'hui.",
        "De la conception industrielle à la gestion documentaire, des essais à l'automatisation des processus, jusqu'au pilotage de projets industriels et au développement d'outils : chaque étape m'a fait grandir. Aujourd'hui, je mets cette double compétence, industrie et informatique, au service de l'aéronautique.",
    ],
    citations: [
        "Rédaction de cahier des charges fonctionnelles",
        "Conception et déploiement de systèmes d'information",
    ],
    imagesGrid: [
        { src: "/assets/img/renault-kangoo-x61.jpg", alt: "Renault Kangoo X61" },
        { src: "/assets/img/formes-de-decoupes.jpg", alt: "Formes de découpe" },
    ],
};

export const chapters = [
    {
        id: "renault",
        logo: { src: "/assets/img/renault-groupe.jpg", alt: "Renault groupe", width: 180, height: 180 },
        title: "Renault",
        span: "1999 — 2007",
        year: 1999,
        blocks: [
            { type: "p", text: "Diplômé d'un DUT Génie Mécanique et Productique à l'IUT d'Aix-en-Provence en 1999, j'ai débuté ma carrière au sein du groupe d'ingénierie ABM, en mission chez Renault Trucks à Lyon Vénissieux, dès le mois d'août. D'abord recruté comme dessinateur industriel sur des missions de conception, mon périmètre a rapidement évolué vers de nouvelles responsabilités." },
            { type: "images", items: [{ src: "/assets/img/renault-kangoo-x61-2.jpg", alt: "Renault Kangoo X61 phase 1", width: 600, height: 469 }] },
            { type: "p", text: "Poursuivant mon parcours, j'ai intégré l'équipe sellerie de véhicule Kangoo (X76) au sein de la division Véhicules Utilitaires de Renault à Villiers-Saint-Frédéric, initialement en collaboration avec le prestataire Eurotechna. Au terme de trois années, j'ai été recruté par Renault pour poursuivre les missions de dessinateur projeteur études." },
            { type: "p", text: "Durant ces près de huit années, mon périmètre de responsabilités a beaucoup grandi, avec une constante majeure : le pilotage de la gestion référentielle en lien direct avec les usines de production à l'international (Maubeuge en France, fournisseur en Allemagne et Curitiba au Brésil), jusqu'au déploiement du Kangoo X61 phase 1." },
            { type: "citation", text: "Assurer la conformité et l'homogénéité des documents techniques suivant les normes et règlements" },
            { type: "p", text: "C'est à ce moment que mes compétences en MS Office ont été mises à profit pour créer des outils bureautiques destinés à la gestion, aux plans d'action. J'ai également apporté mon soutien à d'autres pilotes fonction du service habillages intérieurs et à l'équipe achat de la sellerie." },
            { type: "p", text: "Mon rôle fut essentiellement à cette époque dans l'efficacité opérationnelle du service avant que Renault ne déploie ses outils de gestion de projet intégrés." },
            { type: "citation", text: "Supervision d'essais" },
            { type: "p", text: "Au cours de ces huit années chez Renault, j'ai occupé un rôle transversal essentiel : épauler au quotidien les pilotes fonction tout en pilotant l'intégralité de la gestion documentaire de la sellerie des projets Kangoo, en conception jusqu'en vie série." },
            { type: "p", text: "De la phase de spécification jusqu'à la recette terrain, j'ai rédigé les cahiers des charges, animé les ateliers d'analyse fonctionnelle interservices (en collaboration avec la Qualité) et défini de nouvelles procédures d'essais. J'ai également conçu les plans fonctionnels et audité ceux des fournisseurs de rang 1, avant de superviser les campagnes de tests chez Faurecia en Allemagne et de piloter les plans de validation associés." },
            { type: "images", items: [{ src: "/assets/img/usine-de-cartonnage.jpg", alt: "Usine de production", width: 1350, height: 759 }] },
            { type: "p", text: "Cette expérience m'a permis de développer de nouvelles compétences en collaboration avec une équipe en mode projet, tout en respectant les normes de qualité internationales. Mon intégration dans le « vivier Renault » m'a également donné l'opportunité de suivre les cours du CNAM au sein du site Renault au lieu de les suivre à Paris." },
        ],
    },
    {
        id: "smurfit-kappa",
        logo: { src: "/assets/img/smurfit-kappa.jpg", alt: "Smurfit Kappa", width: 474, height: 474 },
        title: "Smurfit Kappa",
        span: "2008 — 2017",
        year: 2008,
        blocks: [
            { type: "p", text: "En 2008, j'ai décidé de retourner à Marseille pour rejoindre Smurfit Kappa en tant que Responsable Méthodes. Cette entreprise, leader mondial dans le secteur du carton et de l'emballage, m'a offert de nouveaux défis passionnants." },
            { type: "p", text: "Intégré à une Business Unit d'une vingtaine de personnes, j'ai participé à une réorganisation majeure, le passage au tout numérique était un vrai challenge pour certains, et le pilotage plus réactif et itératif demandait une adaptation technologique que j'ai apportée." },
            { type: "citation", text: "Gestion et prospection de fournisseurs" },
            { type: "p", text: "À mon arrivée, j'ai pris en charge le Bureau des Méthodes avec pour priorité d'automatiser les tâches manuelles liées au lancement en production et de faire évoluer l'équipe d'un fonctionnement pur papier vers le numérique, en tirant parti des outils internes existants. En parallèle, je menais aussi la prospection auprès des fournisseurs d'outillages de découpe." },
            { type: "images", items: [{ src: "/assets/img/outil-de-d-coupe-rotative-pour-le-carton.jpg", alt: "Outil de découpe rotative pour le carton", width: 611, height: 401 }] },
            { type: "p", text: "Privilégiant l'efficacité terrain à la complexité technique de l'époque sous Windows, j'ai opté pour une logique séquentielle associée à une interface ergonomique (ruban sur mesure limité aux actions clés), assurant une adoption rapide par les utilisateurs pour remplir l'ensemble de la documentation des lancements en production." },
            { type: "p", text: "En parallèle, j'ai développé des outils sous MS Office pour standardiser les processus et simplifier les flux d'information internes et standardiser les feuilles de calculs." },
            { type: "citation", text: "Organiser l'amélioration des produits et des process" },
            { type: "p", text: "Mes efforts furent récompensés lors d'un audit externe saluant les améliorations apportées par la numérisation documentaire. En parallèle, je travaillais sur un projet visant à optimiser la charge des palettes et le chargement des camions, mais un accident grave a bouleversé ma situation professionnelle." },
            { type: "p", text: "Le portail de l'usine ayant fini sa course sur mes jambes, entraînant une longue période de rééducation." },
        ],
    },
    {
        id: "reconversion",
        logo: { src: "/assets/img/code.jpg", alt: "Code informatique", width: 474, height: 234 },
        title: "La reconversion",
        span: "2022 — 2024",
        year: 2022,
        blocks: [
            { type: "p", text: "Cet accident du travail m'a amené à repenser mon avenir professionnel en cohérence avec ma situation et mon passé pro. J'ai alors fait le choix d'adosser à mes compétences dans l'industrie et une nouvelle en me reconvertissant dans le développement informatique. Avec mon statut de travailleur handicapé (RQTH) et l'accompagnement de la MDPH, j'ai intégré en novembre 2022 l'ESRP 2isa à Millau, où j'ai décroché en 2024 le titre professionnel de Concepteur Développeur d'Applications (RNCP 31678 – niveau 6)." },
            { type: "p", text: "J'ai ensuite commencé la formation IA Microsoft by Simplon, pour continuer à monter en compétence sur les technologies d'aujourd'hui — c'est d'ailleurs en pleine formation que l'ESN ARCESI m'a proposé mon poste actuel." },
            { type: "p", text: "Ainsi, ma carrière professionnelle a été marquée par une évolution constante. Passant de la conception industrielle à la rédaction technique, de la gestion documentaire à celle des essais et à l'automatisation des processus rédactionnels, pour la poursuivre en la combinant avec le développement informatique et l'IA." },
            // Image inventée (SVG) inspirée d'une cover de revue IA : réseau de neurones + puce « IA »
            { type: "images", items: [{ src: "/assets/img/ia-reseau.svg", alt: "Intelligence artificielle — réseau de neurones", width: 640, height: 427 }] },
            { type: "p", text: "Mon parcours m'a permis d'acquérir une solide expérience dans l'analyse fonctionnelle et la gestion documentaire, tout en m'ouvrant de nouvelles perspectives par cette reconversion dans la conception et le développement d'applications." },
        ],
    },
    {
        id: "arcesi",
        logo: { src: "/assets/img/arcesi.png", alt: "ARCESI", width: 395, height: 127 },
        title: "ARCESI",
        span: "depuis fin 2024",
        year: 2024,
        orderInYear: 2,
        blocks: [
            { type: "p", text: "Fin 2024, j'ai rejoint l'ESN ARCESI en tant que chef de projet en acquisition de moyens industriels pour l'industrie aéronautique. Un nouveau chapitre qui fait écho à mon expérience chez Renault et Smurfit Kappa : piloter l'acquisition de moyens industriels, cette fois dans l'aéronautique." },
            { type: "citation", text: "Piloter l'acquisition de moyens industriels pour l'industrie aéronautique" },
            { type: "p", text: "Je suis également chargé du développement des outils informatiques de l'équipe prestataire dont je fais partie : automatiser, fiabiliser et simplifier le quotidien des équipes, comme je l'avais fait avec les outils MS Office plus tôt dans ma carrière." },
            // Robot en noir et blanc (Flickr, licence CC BY 2.0) — représente l'IA, grisé comme les autres images des encadrés
            { type: "images", items: [{ src: "/assets/img/ia-robot.jpg", alt: "Intelligence artificielle — formation IA Microsoft by Simplon", width: 819, height: 1024, gray: true }] },
            { type: "p", text: "J'ai commencé la formation IA Microsoft by Simplon avant d'être embauché ici : c'est en pleine formation qu'ARCESI m'a proposé ce poste, que j'occupe toujours aujourd'hui. L'IA nourrit ma réflexion sur les outils que je développe pour l'équipe." },
            { type: "p", text: "Aujourd'hui, je relie ainsi mes deux mondes — l'industrie et l'informatique — au service de projets aéronautiques concrets." },
        ],
    },
];

/* Contact affiché À LA FIN des chapitres, hors des cartes. */
export const contact = {
    text: "Contactez-moi sur LinkedIn",
    href: "https://www.linkedin.com/in/patricknardidev/",
};

/* Projet personnel présenté après le parcours chronologique. */
export const courseSite = {
    title: "Mon site de cours",
    paragraphs: [
        "Cette web app est une initiative personnelle de partage des connaissances. Marklhor, pour vous servir !",
    ],
    link: {
        label: "Voir les cours",
        href: "https://timmyweatherhead.github.io/site-cours/",
    },
};

export const timeline = [
    {
        type: "school",
        title: "IUT",
        year: 1997,
        href: "https://iut.univ-amu.fr/fr/formations/bachelor-universitaire-de-technologie/but-genie-mecanique-productique",
        lines: ["Génie mécanique et productique", "1999", "Aix-en-Provence 13"],
    },
    {
        type: "entreprise",
        title: "ABMI",
        year: 1999,
        href: "https://abmi-groupe.com/",
        lines: ["détaché chez Renault Trucks", "Dessinateur", "1999-2000 CDD", "Lyon 69"],
    },
    {
        type: "entreprise",
        title: "Euro Techna",
        year: 2000,
        lines: ["détaché chez Renault iDVU", "Projeteur", "2000-2003 CDI", "Villiers-Saint-Frédérique 78"],
    },
    {
        type: "entreprise",
        title: "Renault",
        year: 2003,
        href: "https://www.renaultgroup.com/groupe/activites/#renault-pro",
        lines: ["iDVU", "Projeteur", "2003-2007 CDI", "Villiers-Saint-Frédérique 78"],
    },
    {
        type: "school",
        title: "CNAM",
        year: 2003,
        href: "https://www.cnam-paris.fr/diplome-d-ingenieur-specialite-mecanique-parcours-structure-1178466.kjsp",
        lines: ["Mécanique et structure", "2003-2006", "Paris 75"],
    },
    {
        type: "entreprise",
        title: "Smurfit Kappa",
        year: 2008,
        href: "https://www.smurfitkappa.com/fr/locations/france/smurfit-kappa-provence-mediterranee-brignoles",
        lines: ["Responsable Méthodes", "2008-2017 CDI", "Marseille 13"],
    },
    {
        type: "rqth",
        title: "Accident du travail",
        year: 2009,
        lines: ["2009"],
    },
    {
        type: "school",
        title: "ESRP 2isa",
        year: 2022,
        href: "https://amio-millau.fr/formations/cda",
        rncpHref: "https://www.francecompetences.fr/recherche/rncp/31678/",
        lines: ["Concepteur développeur d'applications — titre RNCP31678 niveau 6 (bac+3) obtenu en 2024", "2022-2024", "Millau 12"],
    },
    {
        type: "school",
        title: "IA Microsoft by Simplon",
        year: 2024,
        orderInYear: 1,
        href: "https://www.simplon.co/",
        lines: ["Formation IA Microsoft by Simplon — commencée avant l'embauche chez ARCESI", "2024"],
    },
    {
        type: "entreprise",
        title: "ARCESI",
        year: 2024,
        orderInYear: 2,
        lines: ["Chef de projet — acquisition de moyens industriels (aéronautique)", "Développement des outils informatiques de l'équipe prestataire", "depuis fin 2024"],
    },
];

/* Recommandations LinkedIn : une carte par recommandant (retournable),
   texte intégral repris de la capture du profil LinkedIn. */
export const recommendations = {
    title: "Recommandations",
    subtitle: "Ce qu’on dit de moi sur LinkedIn",
    linkedin: "https://www.linkedin.com/in/patricknardidev/",
    controls: {
        region: "Carrousel des recommandations",
        read: "Lire la recommandation",
        close: "Revenir à la présentation",
        excerpt: "Texte de la recommandation",
        linkedin: "Voir sur LinkedIn",
        previous: "Recommandation précédente",
        next: "Recommandation suivante",
        choose: "Choisir une recommandation",
        recommendation: "Recommandation de",
    },
    items: [
        {
            id: "chomet",
            name: "Jean-Gilles Chomet",
            role: "Business Développement et représentation commerciale — Automobile Europe",
            date: "19 avril 2021",
            relation: "manager direct de Patrick",
            text: "J’ai travaillé avec Patrick chez Renault à l’IDVU. J’ai apprécié son implication dans les activités dont il était responsable dans l’équipe : gestion référentielle sur les plans, préparation du cahier des charges et des plans de validation pour les sièges d’un nouveau projet. En plus d’être un garçon sérieux, il est très sympathique.",
        },
        {
            id: "marchesini",
            name: "Fabrice Marchesini",
            role: "Catalyseur d’expériences — Manager de transition international, pilotage du changement, transformation digitale, ingénierie, PMO, projets, partenariats & coopérations",
            date: "15 avril 2021",
            relation: "manager direct de Patrick",
            text: "J’ai connu P. Nardi à la Direction de l’Ingénierie Véhicules VU. Il s’est montré un élément sérieux, engagé et très professionnel sur les sujets dont il avait la charge, notamment analyse du besoin, définition des exigences, analyse et rédaction des spécifications fonctionnelles.",
        },
        {
            id: "chapeaublanc",
            name: "Olivier Chapeaublanc",
            role: "Référent Qualité Perçue Digital chez Groupe Renault",
            date: "11 avril 2021",
            relation: "a collaboré avec Patrick (fonction plus élevée)",
            text: "Durant notre période de collaboration, Patrick a fait preuve d’une grande rigueur professionnelle avec la satisfaction du client comme objectif. Il n’hésite pas à approfondir les sujets et à aller au-delà de ce qui est demandé, toujours dans un esprit positif.",
        },
        {
            id: "blavette",
            name: "Davy Blavette",
            role: "Architecte informatique",
            date: "11 avril 2021",
            relation: "manager direct de Patrick",
            text: "Patrick est très professionnel et n’hésite pas à approfondir les concepts. Curieux, réfléchi et persévérant, il a su démontrer de bonnes qualités d’analyse pour mener à bien des projets informatiques.",
        },
    ],
};

/* ==========================================================================
   Fusion du parcours par date : chapitres (cartes) + jalons (timeline)
   -> un seul flux chronologique pour la ligne serpentine (desktop).
   ========================================================================== */
export const aboutNavigation = {
    label: "Sommaire du parcours",
    periodLabel: "de 1999 à aujourd'hui",
    entries: [
        ...chapters.map((chapter) => ({ id: chapter.id, label: chapter.title, heading: "chapter-" + chapter.id })),
        { id: "cours", label: courseSite.title, heading: "chapter-cours" },
        { id: "recommandations", label: recommendations.title, heading: "reco-title" },
    ],
};

export const fibonacciIdentity = {
    label: "Mon parcours professionnel",
    tiles: ["/assets/img/fibonacci/one-a.svg", "/assets/img/fibonacci/one-b.svg",
        "/assets/img/fibonacci/two.svg", "/assets/img/fibonacci/three.svg", "/assets/img/fibonacci/five.svg"],
};

export function mergeParcoursByDate(chaptersList, timelineList) {
    const items = [
        ...chaptersList.map((c) => ({ kind: "chapter", year: c.year, id: c.id, data: c })),
        ...timelineList.map((t) => ({ kind: "milestone", year: t.year, id: t.title, data: t })),
    ];
    // L'ordre dans l'année distingue les événements dont seule l'année est connue.
    // À date égale, le chapitre précède son jalon et les autres éléments restent stables.
    return items.sort((a, b) =>
        a.year - b.year ||
        (a.data.orderInYear ?? 0) - (b.data.orderInYear ?? 0) ||
        (a.kind === b.kind ? 0 : a.kind === "chapter" ? -1 : 1)
    );
}
