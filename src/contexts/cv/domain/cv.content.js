// Public CV content. Keep private contact details out of the web bundle and PDF.
export const cv = {
    title: "CV professionnel",
    role: "Chef de projets industriels · Acquisition, méthodes et digitalisation",
    location: "Marseille",
    linkedin: "https://www.linkedin.com/in/patricknardidev/",
    linkedinLabel: "linkedin.com/in/patricknardidev",
    pdf: "/cv/Patrick-Nardi-CV.pdf",
    downloadLabel: "Télécharger le CV en PDF",
    profileTitle: "Profil",
    profile: "Chef de projet chez ARCESI, je pilote l’acquisition de moyens industriels et je développe des outils de suivi pour mon équipe. Mon parcours associe méthodes de fabrication, conception mécanique et développement d’applications.",
    skillsTitle: "Compétences clés",
    skills: [
        { title: "Industrie et méthodes", items: ["Analyse du besoin", "CdCF", "Acquisition et réception de moyens", "Planification", "AMDEC", "Standardisation"] },
        { title: "Numérique", items: ["JavaScript", "Apps Script", "SQL", "Python", "Google AppSheet", "NoCode", "IA et automatisation"] },
    ],
    experienceTitle: "Expériences professionnelles",
    experiences: [
        {
            title: "Chef de projets — ARCESI · Mission d’acquisition et de digitalisation",
            period: "Depuis novembre 2024 · Marignane",
            details: [
                "Traduire les besoins exprimés par les équipes en cahiers des charges fonctionnels et analyser les risques liés à chaque moyen industriel.",
                "Comparer les offres, animer les échanges techniques et participer aux négociations fournisseurs.",
                "Réceptionner plus de 20 moyens par an, participer aux essais, suivre les réserves et signer les réceptions par délégation.",
                "Planifier les jalons et coordonner les échanges avec les achats, la maintenance, la métrologie, la SSE et la fabrication.",
                "Concevoir des outils de pilotage avec JavaScript et le NoCode. Utiliser l’IA pour appuyer le choix des fournisseurs, la rédaction des documents et l’analyse des risques.",
            ],
        },
        {
            title: "Développeur stagiaire — Ntico",
            period: "2024 · 3 mois · Montpellier · Stage de fin de formation CDA",
            details: [
                "Analyser les besoins et maquetter sous Figma l’administration d’XPérienCe, application de suivi des collaborateurs.",
                "Faire évoluer les interfaces Vue.js/Quasar et l’API REST Java/Spring Boot. Créer et adapter les tests JUnit/Mockito.",
            ],
        },
        {
            title: "Responsable méthodes — Smurfit Kappa",
            period: "2008–2017 · Marseille · Cartonnage",
            details: [
                "Définir les gammes de fabrication, chiffrer les mises en production et suivre la validation des outillages fournisseurs.",
                "Concevoir avec les utilisateurs des outils Excel/VBA pour numériser les lancements, les chiffrages et les documents techniques.",
            ],
        },
        {
            title: "Dessinateur projeteur d’études — Renault i.DVU",
            period: "2000–2007 · Paris (VSF) · Selleries de véhicules utilitaires",
            details: [
                "Assister le chef de projet sur l’intégration des sièges. Standardiser les CdCF et les plans fonctionnels, préparer les plans de validation.",
                "Modéliser sous CATIA, suivre les essais fournisseurs et tenir le référentiel des sièges destiné à l’usine de montage.",
            ],
        },
        {
            title: "Dessinateur projeteur d’études — Bat’s (ABMI)",
            period: "1999–2000 · Lyon · Mission chez Renault Trucks",
            details: ["Modéliser les habillages extérieurs en 3D sous Euclid et assurer la gestion documentaire."],
        },
    ],
    educationTitle: "Formation",
    education: [
        { period: "2024 · ESRP 2isa · Millau", title: "Concepteur développeur d’applications, Bac+3." },
        { period: "1999 · IUT · Aix-en-Provence", title: "Technicien supérieur en Génie mécanique et productique, Bac+2." },
        { period: "1997 · Lycée Les Remparts · Marseille", title: "Baccalauréat STI, génie mécanique et productique (GMP)." },
    ],
    motion: {
        tiles: ["/assets/img/cv/industry.svg", "/assets/img/cv/method.svg", "/assets/img/cv/design.svg", "/assets/img/cv/code.svg", "/assets/img/cv/ai.svg"],
        play: "Animer les cubes", pause: "Mettre les cubes en pause",
    },
};
