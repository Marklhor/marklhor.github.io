export function closingWords(awards) {
    const has = id => awards.some(a => a.id === id);
    const first = has("hold") ? "Vous avez gardé les pièces à part malgré la pression du délai." : has("adapt") ?
        "Vous avez réévalué votre planning après le rappel du technicien." :
        "Vous avez confronté la promesse du fournisseur aux mesures réelles.";
    const next = has("cycle") ? "Vous avez aussi transformé un incident en contrôle pour les prochaines livraisons." :
        "Vous avez vérifié votre règle en inversant les messages.";
    return first + " " + next +
        " C’est ainsi que je travaille. Avant de donner mon accord, je veux pouvoir montrer au client ce que nous avons vérifié ensemble.";
}
export const families = [
    ["Analyse et conception", ["mastery", "architecture", "budget"]],
    ["Qualité et fiabilité", ["guardian", "hold", "regression", "rigorous"]],
    ["Pilotage de projet", ["direct", "revised", "adapt", "reasoned"]],
    ["Amélioration continue", ["cycle", "independent", "growth", "persevere"]]
];
export const awardGuide =
    "Les distinctions dépendent de vos choix et des défauts rencontrés. Une version fidèle dès J+45 permet de gagner Validation rigoureuse. Une régression vous donne l’occasion de la repérer. Autonomie et progression peuvent aller ensemble si vous corrigez vous-même une erreur.";
export function awardGroups(awards) {
    return families.map(([title, ids]) => [title, awards.filter(award => ids.includes(award.id))]).filter(([,
        items]) => items.length);
}
