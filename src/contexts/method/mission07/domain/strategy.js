import {
    DIAMETER
} from "./specification";
export const proposals = [{
        title: "Ajouter un profil partagé et faire les essais ensemble",
        reply: "Si vos opérateurs participent aux essais, je peux proposer 1 400 € et trois jours. Je fournis les traces des deux références.",
        cost: 1400,
        days: 3,
        trust: 4
    },
    {
        title: "Demander une livraison accélérée avec un deuxième intervenant",
        reply: "Je mobilise un renfort pour 1 950 € et deux jours, avec les mêmes preuves. L’ordre de passage des profils reste à tester.",
        cost: 1950,
        days: 2,
        trust: 2
    },
    {
        title: "Exiger la modification immédiate sans avenant",
        reply: "La référence B ne figure pas au contrat. Précisons par écrit ce que vous voulez ajouter avant de fixer un prix et une date.",
        trust: -5
    }
];
export const tariffs = [{
        title: "Conserver le devis et exiger les deux jeux de preuves",
        extra: 0,
        lag: 0,
        maintainsControls: true
    },
    {
        title: "Proposer une journée de plus contre 250 € de remise",
        extra: -250,
        lag: 1,
        maintainsControls: true
    },
    {
        title: "Supprimer les essais de A pour réduire la facture",
        extra: -400,
        lag: 0,
        maintainsControls: false
    }
];
export const profiles = {
    A: [DIAMETER.min, DIAMETER.max],
    B: [24900, 25100]
};
