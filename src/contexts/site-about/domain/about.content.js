import { methodAvailable } from "../../../core/domain";

export const siteAbout = {
    title: "À propos",
    introduction: "Qu’est-ce que cet outil va simplifier pour la personne qui s’en sert ? Du dessin industriel au développement d’applications, cette question guide mon travail.",
    principles: [
        {
            id: "ingenierie",
            title: "Partir du terrain",
            image: "bras-industriel",
            text: "Chez ARCESI, je pense aux essais de réception dès la rédaction du cahier des charges. Je traduis les besoins exprimés par les équipes en critères que nous pourrons vérifier sur l’équipement.",
        },
        {
            id: "methode",
            title: "Tester et ajuster",
            image: "requirements",
            text: "Chez Ntico, un essai à l’écran pouvait m’amener à revoir une règle côté serveur, puis à adapter l’interface. Ces allers-retours suivent la logique du cycle PDCA. Je prépare, je réalise, je vérifie et j’ajuste.",
        },
        {
            id: "qualite",
            action: methodAvailable ? { label: "Explorer ma méthode", to: "/ma-methode" } : null,
            title: "Concevoir pour durer",
            image: "code",
            text: "Mon expérience dans l’industrie m’a appris à penser à la maintenance dès la conception. J’applique cette même logique au développement informatique. La qualité du code, sa lisibilité et son architecture comptent autant pour moi que le résultat visible. Je conçois mes applications pour qu’elles puissent évoluer et être comprises, maintenues et améliorées par d’autres développeurs.",
        },
        {
            id: "transmission",
            title: "Transmettre ce que j’apprends",
            image: "books",
            text: "Timmy Weatherhead, c’est le lecteur que j’imagine quand j’écris mes cours. En me mettant à sa place, je repère les étapes que j’ai sautées parce qu’elles me semblaient évidentes. Avec PhiMotion, j’explore aussi la façon dont le mouvement peut éclairer une idée.",
        },
    ],
    signatureInfo: {
        title: "La signature Marklhor",
        text: "J’ai choisi Marklhor comme pseudonyme lors de mes premiers échanges en ligne. Aujourd’hui, je signe mes projets personnels de ce nom.",
    },
    actions: [
        { label: "Découvrir mon parcours", to: "/mon-parcours" },
        { label: "Explorer mes projets", to: "/github" },
        { label: "Lire mes cours", href: "https://timmyweatherhead.github.io/site-cours/" },
    ],
};
