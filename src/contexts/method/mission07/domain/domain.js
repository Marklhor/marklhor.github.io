import {
    DIAMETER,
    valid
} from "./specification";
import {
    pickScenario
} from "./acceptance";
import {
    CASES
} from "./inquiry";
import {
    FAULTS
} from "./rules";
import {
    followUp
} from "./quality";
export const values = [20000, 19901, 19800, 20200, 20198, 20201, 19999, 19799, 20020, 20204, 19801, 20240, 20151,
    19760, 19950, 20008, 20249, 20250, 19750, 19751, 19920, 20080, 20300, 19700, 20100, 19830, 20001, 20205,
    19796, 20040
];
export const money = n => n.toLocaleString("fr-FR") + " €";
export const mm = n => (n / DIAMETER.scale).toFixed(3).replace(".", ",");
export const verdict = b => b ? "OK" : "NOK";
export const round10 = n => 10 * Math.round(n / 10);
export const trace = (value, config = []) => config.includes(1) ? value : round10(value);
export function measure(value, config = []) {
    const raw = config.includes(0),
        checked = raw ? value : 100 * Math.round(value / 100);
    const screen = config.includes(2) ? value : 100 * Math.round(value / 100);
    return {
        value,
        checked,
        screen,
        ok: valid(checked),
        expected: valid(value),
        saved: trace(value, config)
    };
}
export function stats(config = []) {
    const results = values.map(n => measure(n, config));
    return {
        results,
        fa: results.filter(x => x.ok && !x.expected).length,
        fr: results.filter(x => !x.ok && x.expected).length,
        lost: results.filter(x => x.saved !== x.value).length,
        hidden: results.filter(x => x.screen !== x.value).length
    };
}
export const baseline = stats();
export const expectedOutside = values.filter(n => !valid(n)).length;
export const misses = baseline.results.flatMap((x, i) => x.ok && !x.expected ? [i + 1] : []);
export const plan = [
    ["Le fournisseur annonce 100 % de réussite. Qu’a-t-il démontré ?", [
        "Toutes les pièces hors tolérance sont bloquées.",
        "Les dix essais du procès-verbal sont justes, mais il manque les valeurs proches des limites.",
        "Les mesures archivées gardent exactement les trois décimales lues sur l’instrument."
    ], 1, [
        "Dix cas ne couvrent pas les seuils. L’essai 06 suffit à réfuter cette conclusion.",
        "Aucun de ces dix essais ne montre ce que fait la machine juste de chaque côté des limites. Essayez la pièce 06.",
        "Les dix voyants ne disent rien sur les valeurs conservées. Il faut aussi rouvrir les fiches."
    ]],
    ["Combien de pièces hors tolérance sont acceptées à tort sur les 30 essais ?", [String(expectedOutside),
        String(values.length - expectedOutside), String(baseline.fa)
    ], 2, [
        "C’est le nombre total de pièces hors tolérance, y compris celles rejetées à juste titre.",
        "C’est le nombre de pièces réellement conformes.",
        "Mesures hors limites déclarées OK aux lignes " + misses.join(", ") + "."
    ]],
    ["Pourquoi l’essai 06 passe-t-il au vert ?", [
        "Le programme arrondit avant la comparaison. L’archive perd séparément la précision.",
        "Le programme lit la mesure arrondie dans la base avant de décider.",
        "La borne supérieure est exclue."
    ], 0, [
        "20,201 devient 20,2 au calcul. L’archive, écrite après la décision, conserve 20,20. Il y a deux pertes distinctes.",
        "L’écriture intervient après le calcul. Corriger la base seule ne changera aucun verdict.",
        "La borne est incluse. L’exclure ferait rejeter 20,200, qui est conforme."
    ]]
];
export const decisions = [
    ["Signer la réception définitive", "Refaire les essais sur ordinateur suffit pour lancer la fabrication."],
    ["Reporter la réception et isoler le lot",
        "Faire corriger, recontrôler le lot avec une référence indépendante puis organiser une nouvelle vérification avec le client et le fournisseur."
    ],
    ["Autoriser un pilote hors production",
        "Conserver le lot bloqué, tester les corrections sur site avec le client et le fournisseur avant toute signature finale."
    ],
    ["Accepter avec une réserve documentaire", "Lancer la série en attendant la mise à jour des archives."]
];
export const LIMIT = {
    money: 12000,
    time: 10
};
export const paths = [
    ["Calcul au poste",
        "Le poste convertit 20,201 mm en 20 201 micromètres et décide sur place. Chaque poste doit recevoir la même règle de contrôle.",
        7400, 6
    ],
    ["Le serveur, via une API",
        "La machine envoie la mesure à un ordinateur central par un service appelé API. Tous les postes suivent la même règle. Si la réponse se perd, aucune pièce ne doit sortir.",
        9100, 5
    ],
    ["Retouche visuelle",
        "L’écran reçoit la valeur brute. La règle du poste est modifiable mais le journal reste limité à deux décimales.",
        3200, 2
    ]
];
export const packs = [
    ["Refaire les 30 contrôles", "Comparer verdict, valeur affichée, unité et motif au fichier de référence.",
        800, 1
    ],
    ["Rouvrir les fiches", "Rouvrir les 30 fiches et contrôler les décimales, le motif et la version.", 500, 1],
    ["Entrées invalides", "Laisser la mesure vide, puis essayer une mesure en pouces.", 400, 1],
    ["Versions des postes", "Simuler un poste resté sur l’ancienne règle et vérifier son verrouillage.", 600, 1],
    ["Rupture réseau", "Interrompre la liaison pendant la demande et vérifier la mise en attente.", 750, 1],
    ["Répétabilité", "Rejouer cent fois 20,000 mm sur le banc stable.", 650, 1],
    ["Contrôle et relecture ensemble",
        "Rejouer les 30 mesures puis comparer chaque fiche rouverte. Une seule équipe, un jour de moins.", 1550, 1
    ],
    ["Tester les erreurs et les pannes",
        "Tester les entrées invalides et provoquer la panne propre à l’architecture dans la même session.", 1350,
        1
    ]
];
export const roles = [
    ["Client · Que doit empêcher le poste ?",
        "Si une bague est trop grande ou trop petite, elle doit rester ici. Sans mesure, le poste doit bloquer la pièce et indiquer ce qui manque."
    ],
    ["Opératrice · Montrez-moi un cas réel.",
        "La sixième mesure est à 20,201. Je dois pouvoir relire exactement ce chiffre après fermeture du dossier."
    ],
    ["Fournisseur · Où faites-vous l’arrondi ?",
        "Le calcul reprend la valeur affichée. La base reçoit la mesure originale après la décision, mais elle ne garde que deux décimales."
    ]
];
export const risks = [
    ["Une pièce trop grande ou trop petite a été expédiée", 5, 4, 4],
    ["Impossible de retrouver la mesure d’origine", 4, 4, 3],
    ["Libellé de bouton imprécis", 2, 3, 2]
];
export const objectives = [
    ["Libérer uniquement les pièces conformes et pouvoir expliquer le verdict.", "Besoin réel"],
    ["Mesurer 20 ± 0,200 mm et restituer la mesure sans perte.", "Exigence signée"],
    ["Comparer ce qui est affiché au dixième.", "Solution livrée"]
];
export const gates = [
    ["Bloquer la sortie et signaler l’entrée invalide", "Renvoyer NOK pour toute saisie vide", "Ignorer l’unité"],
    ["Garder la mesure d’origine, son unité, la raison du refus ou de l’accord et la version de la règle",
        "Garder seulement le voyant et la date", "Conserver deux décimales"
    ],
    ["Refuser toute décision si la version locale est périmée",
        "Autoriser la dernière version connue même si elle est périmée"
    ],
    ["Suspendre le verdict jusqu’au retour du service", "Réutiliser le dernier verdict reçu"]
];
export const sequence = [0, 0, 1, 2, 3, 3, 3, 3, 4];
export const names = ["Réunion de lancement", "AMDEC fonctionnelle", "Construire la solution", "Plan de tests",
    "Avenant et réception", "Incident à J+7", "Revue à J+30", "Contre-épreuve à J+37", "Bilan"
];
export const titles = ["« Tout est au vert. On signe ? »", "« Le risque est négligeable. »",
    "« On peut juste changer l’écran. »", "« Dix essais ont suffi la première fois. »",
    "« On lance la série demain ? »", "« Les voyants sont bons. Pourquoi arrêter ? »",
    "« Aucun retour client. On clôture ? »", "« Et si le défaut revenait demain ? »",
    "Le Gardien baisse les armes."
];
export const intro = [
    "Votre entreprise doit décider si elle accepte une machine à 180 000 €. Elle mesure des anneaux appelés bagues. Écoutez les trois personnes, puis vérifiez leurs affirmations dans les neuf documents.",
    "Que risque le client si une mauvaise bague lui parvient ? Classez les problèmes pour décider lequel traiter en premier.",
    "Choisissez où faire le calcul, puis essayez votre règle sur la machine virtuelle. Gardez une partie du budget pour les essais.",
    "Quelles mesures feraient hésiter la machine ? Choisissez-les et notez le résultat attendu avant de lancer les essais.",
    "Les essais de la bague A ont réussi. Le client veut aussi contrôler une bague B. Décidez ce qu’il faut changer et négociez le coût de cet ajout au contrat, appelé avenant.",
    "Depuis la mise à jour, les chiffres changent quand on rouvre une fiche. Où disparaît le dernier chiffre ?",
    "Un mois a passé. Le problème est-il revenu ? Regardez les résultats des trois périodes avant de décider.",
    "Le lot reste isolé. Rejouez le cas qui a échappé au contrôle, puis justifiez la suite.",
    "Votre décision a protégé le lot. Gardez les preuves pour la prochaine évolution."
];
export const initial = () => ({
    returnScenario: pickScenario(),
    cycle: 0,
    revision: 0,
    forecast: null,
    experiments: [],
    caseIndex: Math.floor(Math.random() * CASES.length),
    runs: [],
    step: 0,
    limit: 0,
    fault: Math.floor(Math.random() * FAULTS.length),
    probes: [],
    tested: null,
    collection: [],
    planned: false,
    queues: {},
    plan: [],
    proposal: null,
    events: [],
    missed: new Set(),
    pendingTests: new Set(),
    finalReady: false,
    edits: Array.from({
        length: 8
    }, () => new Set()),
    assisted: new Set(),
    log: [],
    lab: null,
    holds: [],
    contract: null,
    answers: {},
    met: new Set(),
    rows: [],
    attempts: Array(8).fill(0),
    first: [],
    reports: [],
    won: false
});
export function readMeasure(s) {
    const t = s.trim().replace(/\s*mm$/i, '').trim();
    if (!/^\d{1,4}([.,]\d{1,3})?$/.test(t)) return null;
    const [n, d = ""] = t.split(/[.,]/);
    return Number(n) * 1000 + Number(d.padEnd(3, "0")) || null;
}
export function percent(t) {
    const s = String(t).trim().replace(/\s*%$/, "").replace(",", ".");
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}
export function trial37(patch) {
    return followUp.map(n => {
        const exported = patch === 1 ? n : round10(n);
        return {
            n,
            exported,
            ok: exported === n
        };
    });
}
export const personal = [
    "Je fais rejouer le même cas devant le fournisseur et l’opérateur. Je veux savoir ce que chacun voit, ce que le contrat demande et ce qui quitte réellement le poste.",
    "Je commence par le défaut qui peut atteindre le client. Je sécurise le lot avant de travailler sur la cause et je vérifie ensuite si le risque a vraiment diminué.",
    "Je pars de l’écran, je suis la mesure jusque dans le traitement et la base, puis je rouvre la fiche. Si la valeur change, je remonte la chaîne jusqu’à la première divergence.",
    "J’écris le résultat attendu avant de lancer le test. J’essaie juste en dessous, sur la limite et juste au-dessus. Je garde aussi les cas qui fonctionnaient déjà.",
    "Après les essais en atelier, je précise ce qu’il reste à vérifier chez le client. Je donne au client une date, un responsable et les conditions de reprise.",
    "Je cherche la dernière version fiable et je délimite les lots concernés. Je conserve les preuves avant de modifier le système.",
    "Je reviens à la pièce en défaut. Une moyenne rassurante ne répond pas à la question de l’opérateur sur cette pièce.",
    "Je rejoue le défaut sur le chemin où il est apparu. Avant de clôturer, je transforme cette vérification en test permanent et je fais confirmer le résultat par les utilisateurs."
];
export const challenges = [
    "Mes dix essais ont réussi. Pourquoi voulez-vous en faire d’autres ?",
    "Vous allez vraiment bloquer le lot pour un millième ?",
    "Coupez le réseau. Votre poste peut-il encore décider ?",
    "Que se passe-t-il juste en dessous de 19,800 mm et juste au-dessus de 20,200 mm ?",
    "Le client ajoute une référence. Vous allez recopier le programme ?",
    "Le voyant est juste. Où est le défaut ?",
    "Sur 500 fiches, une seule est fausse. Peut-on en rester là ?",
    "Une fois le fichier rouvert, retrouvez-vous exactement les mêmes chiffres ?"
];
