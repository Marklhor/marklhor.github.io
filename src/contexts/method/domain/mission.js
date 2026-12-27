import { InterventionLab } from "./simulation";
export const DocumentId = Object.freeze({
    measurements: 0,
    drawing: 1,
    planning: 2,
    incidents: 3,
    trial: 4,
    application: 5,
    conditions: 6,
});
export const ActionId = Object.freeze({
    drawing: 0,
    measurements: 1,
    planning: 2,
    batch: 3,
    retry: 4,
    acceptance: 5,
});
export const actionCount = Object.keys(ActionId).length;
export const documentCount = Object.keys(DocumentId).length;
export const decisionPage = documentCount;
export const planPage = decisionPage + 1;
export const clauseCount = 2;
export function validateGraph(graph) {
    const active = new Set(),
        done = new Set();
    function visit(i) {
        if (!Number.isInteger(i) || !graph[i]) throw new Error("Prérequis inconnu");
        if (active.has(i)) throw new Error("Cycle dans les prérequis");
        if (done.has(i)) return;
        active.add(i);
        graph[i].forEach(visit);
        active.delete(i);
        done.add(i);
    }
    graph.forEach((_, i) => visit(i));
}
export const evidenceFiles = [
    [
        "Rapport dimensionnel",
        "Contrôle Q-27 · Vendredi, 08 h 15",
        "Cible 20 ± 0,2 mm. Mesure manuelle 20,1 mm. Le fichier indique « 20,1 » et le logiciel refuse la ligne.",
        "20,1 est dans la tolérance. Seul le séparateur change entre les lignes 01 et 04. Vérifiez le lecteur de fichier avant de régler la machine.",
        ["Régler la machine à nouveau", "Tester la lecture du fichier et conserver la mesure"],
        1,
    ],
    [
        "Plan de fabrication",
        "Dossier P-021 · 09 h 10",
        "La version D vient d’arriver sans signature. La version C est signée et le registre la désigne comme seule version applicable.",
        "La date de réception ne remplace ni la signature ni la validation du plan.",
        ["Retenir C et isoler le brouillon D", "Monter avec D, le dernier fichier reçu"],
        0,
    ],
    [
        "Planning du site",
        "Livraison vendredi soir · 10 h 00",
        "Deux jours de montage. Site fermé samedi, dimanche et lundi. La technicienne peut intervenir le mercredi après le montage.",
        "Les jours de montage sont mardi et mercredi. Le rendez-vous initial du lundi est intenable.",
        ["Maintenir les essais lundi", "Confirmer mercredi en fin de journée"],
        1,
    ],
    [
        "Registre des incidents",
        "Assistance · 11 h 20",
        "Deux lignes D-042 et D-043. Même numéro d’envoi A17, même contenu, à quatre secondes d’intervalle. Le journal signale une réponse perdue.",
        "Deux interventions correspondent à une seule intention. Gardez une trace de la relance.",
        ["Rapprocher les deux interventions et tracer le doublon", "Ouvrir deux interventions pour A17"],
        0,
    ],
    [
        "Essai fournisseur",
        "Procès-verbal · 13 h 40",
        "Limite signée 55 s par pièce. Cycle réel 52 s. Besoin du client 60 pièces bonnes en 1 h. Deux pièces à refaire et huit minutes de préparation.",
        "62 × 52 + 480 = 3 704 s. Le cycle est conforme mais il manque 104 s pour tenir l’heure. Les causes restent à établir.",
        ["Accepter le débit sur le seul cycle", "Distinguer clause tenue et objectif horaire manqué"],
        1,
    ],
    [
        "Correctif logiciel",
        "Recette locale · 15 h 10",
        "Le doublon a disparu sur ordinateur. Après une coupure, le téléphone crée encore deux interventions pour le même envoi. Une tablette est prévue.",
        "Une règle commune doit reconnaître le numéro d’envoi. Vérifiez aussi qu’une nouvelle demande volontaire reste possible.",
        [
            "Corriger le service commun et retester les trois écrans",
            "Copier le correctif sur téléphone et diffuser immédiatement",
        ],
        0,
    ],
];
export const createCase = (path) => ({
    pending: [],
    masks: [1, 2, 1, 1, 1, 1, 1],
    delegates: Array(actionCount).fill(-1),
    early: Array(actionCount).fill(-1),
    history13: [],
    pilot: freshPilot(),
    clues: 0,
    clue: 0,
    picks: [],
    audit: false,
    built: false,
    layers: [-1, -1, -1],
    investigate: false,
    cause: -1,
    reopened: [],
    doc: 0,
    answers: Array(documentCount).fill(-1),
    path,
    decision: -1,
    tries: 0,
    done: false,
    view: [0, 1, 0, 0, 0, 0, 0],
    reason: -1,
    active: 0,
    comment: 0,
    repeat: false,
    release: -1,
    actions: Array.from(
        {
            length: actionCount,
        },
        () => [-1, -1, -1, 0],
    ),
    start: calendar.saturday,
    testDay: calendar.monday,
    relays: [0, 0, 0],
    fixed: false,
    verified: 0,
    extra: false,
    example: false,
});
export const isCorrect = (f, i) =>
    f.answers[i] === (i === DocumentId.conditions ? f.path : evidenceFiles[i][5]);
export const docNames = ["Mesures", "Plans", "Planning", "Incidents", "Essai", "Application", "Conditions"];
const maskOf = (...indices) => indices.reduce((mask, index) => mask | (1 << index), 0);
const requiredViews = Object.freeze({
    [DocumentId.measurements]: maskOf(0, 3),
    [DocumentId.drawing]: maskOf(1, 2),
    [DocumentId.planning]: maskOf(0, 1),
    [DocumentId.incidents]: maskOf(1),
    [DocumentId.trial]: maskOf(0, 1),
    [DocumentId.conditions]: maskOf(0, 1, 2),
});
export const allClients = maskOf(0, 1, 2);
export const allLogs = maskOf(0, 1, 2);
export const calendar = Object.freeze({ saturday: 1, sunday: 2, monday: 3, tuesday: 4, wednesday: 5 });
export function viewed(f) {
    if (f.doc === DocumentId.application) return f.verified === allClients && f.extra;
    const required = requiredViews[f.doc];
    if (!required || (f.masks[f.doc] & required) !== required) return false;
    return (
        f.doc !== DocumentId.planning || (f.start === calendar.tuesday && f.testDay === calendar.wednesday)
    );
}

export const duties = [
    [
        "Plan applicable",
        "Malik · Méthodes",
        "Plan C signé",
        "Vérifier la révision avant de monter la platine.",
        0,
        [],
        "Registre à jour · P-021 C visé. Le brouillon D est isolé.",
    ],
    [
        "Mesures du fichier",
        "Lina · Qualité",
        "Relevé de contrôle",
        "Comparer les deux séparateurs et les valeurs limites avant les essais.",
        1,
        [],
        "Le contrôle accepte 20,1 et 20.1 ainsi que les deux bornes. La valeur 20,5 est refusée.",
    ],
    [
        "Créneau de montage",
        "Inès · Pilotage",
        "Planning confirmé",
        "Réserver les ressources avant le montage et vérifier la disponibilité du site.",
        0,
        [],
        "Site ouvert mardi et mercredi. Inès et la technicienne confirment les essais mercredi soir.",
    ],
    [
        "Performance du lot",
        "Hugo et Sarah · Production",
        "Deux lots chronométrés",
        "Vérifier deux lots consécutifs après montage et avant le démarrage.",
        2,
        [ActionId.drawing, ActionId.measurements, ActionId.planning],
        "Deux lots de 60 pièces bonnes · 58 min 52 s puis 59 min 44 s. Sarah et Hugo ont signé.",
    ],
    [
        "Correction des relances",
        "Équipe développement",
        "Rapport de tests",
        "Vérifier le service commun avant les essais utilisateurs.",
        1,
        [],
        "Trois écrans simulés. A17 retrouve une seule intervention après relance. A18 ouvre une intervention distincte.",
    ],
    [
        "Accord des utilisateurs",
        "Amina · Utilisatrice",
        "Compte rendu de recette",
        "Faire confirmer le résultat en situation après les tests techniques et avant le démarrage.",
        2,
        [ActionId.retry],
        "Amina a rejoué les demandes sur ordinateur, téléphone et tablette de recette. Les interventions sont distinctes et son accord est enregistré.",
    ],
];
export const actionDeadlines = ["Avant montage", "Avant essais", "Avant mise en service"];
export const expectedAction = (i) => [i, duties[i][4], i];
export const configured = (f, i) =>
    expectedAction(i).every(
        (v, k) =>
            f.actions[i][k] === v ||
            (k === 0 && f.delegates[i] === f.actions[i][k] && f.delegates[i] >= 0) ||
            (k === 1 && f.early[i] === f.actions[i][k] && f.early[i] >= 0),
    );
export const hasValidProof = (f, i) =>
    configured(f, i) && f.actions[i][3] === 1 && duties[i][5].every((n) => hasValidProof(f, n));
export const countCompletedActions = (f) => duties.filter((_, i) => hasValidProof(f, i)).length;
export const qualified = (f) =>
    f.answers.length === documentCount &&
    f.answers.every((v, i) => isCorrect(f, i)) &&
    f.decision === f.path + 1 &&
    f.reason === f.path;
export const isReleaseApproved = (f) =>
    qualified(f) && countCompletedActions(f) === actionCount && f.release === 1;

export function resetProof(f, i) {
    f.pending = [];
    if (f.actions[i][3]) {
        recordEvent(f, 1, i);
        if (!f.reopened.includes(i)) f.reopened.push(i);
    }
    f.actions[i][3] = 0;
    revokeApproval(f);
    f.comment = 0;
    duties.forEach((d, n) => {
        if (d[5].includes(i)) resetProof(f, n);
    });
    if (i === ActionId.batch) {
        f.repeat = false;
        f.investigate = false;
        f.clues = f.clue = 0;
        f.cause = -1;
    }
    if (i === ActionId.measurements) f.layers = [-1, -1, -1];
}

export const candidates = [
    "Vérifier le plan de montage",
    "Contrôler la lecture des mesures",
    "Confirmer le créneau du site",
    "Mesurer le débit sur deux lots",
    "Sécuriser les relances",
    "Faire essayer la solution à Amina",
    "Recalibrer la machine pour la ligne 01",
    "Remplacer le plan signé par le dernier reçu",
    "Lancer la série pour vérifier le débit",
];
export const documentImpacts = [[1], [0], [2], [4], [3], [4], [3, 5]];

export function revokeApproval(f) {
    if (f.release === 1) {
        recordEvent(f, 5, f.pilot.phase);
        recordEvent(f, 11);
        f.pilot = freshPilot();
    }
    f.release = -1;
    f.done = false;
}

export function reopenDocument(f, doc) {
    const before = duties.map((_, i) => hasValidProof(f, i));
    documentImpacts[doc].forEach((i) => resetProof(f, i));
    f.reopened = [
        ...new Set([...f.reopened, ...before.flatMap((v, i) => (v && !hasValidProof(f, i) ? [i] : []))]),
    ];
    f.reason = f.decision = -1;
}

export function freshPilot() {
    return InterventionLab.initial();
}
export function recordEvent(f, kind, index = -1) {
    f.history13.push([kind, index, f.pilot.score, InterventionLab.surveyDay(f.pilot)]);
}
validateGraph(duties.map((action) => action[5]));

export const documentOptions = [
    ["Ligne 01", "Ligne 02", "Ligne 03", "Ligne 04"],
    ["Plan B", "Plan C", "Plan D"],
    ["Prévision", "Mon planning"],
    ["Tous les dossiers", "Même envoi A17"],
    ["Cycle seul", "Lot complet"],
    ["Ordinateur", "Téléphone", "Tablette"],
    ["Article 1", "Article 2", "Article 3"],
];

export const questions = [
    "La première ligne justifie-t-elle un réglage ?",
    "Quel dessin Malik peut-il remettre à l’atelier ?",
    "Quel rendez-vous confirmez-vous ?",
    "Que faire des deux interventions créées pour le même envoi ?",
    "Quelle performance pouvez-vous confirmer ?",
    "Comment éviter le même problème sur le prochain appareil ?",
    "Que pouvez-vous signer aujourd’hui ?",
];

export const criteria = [
    "Comparez les lignes 01 et 04. Un seul paramètre change.",
    "Ouvrez les versions C et D.",
    "Ouvrez Mon planning. Placez les deux jours de montage et la réception.",
    "Filtrez les envois A17.",
    "Comparez le cycle et le lot.",
    "Reproduisez la relance sur ordinateur et téléphone. Testez ensuite la correction sur les trois écrans et envoyez une demande distincte.",
    "Consultez les trois articles.",
];

export const actionFields = ["Responsable", "Échéance", "Preuve attendue"];

export function validSelection(picks) {
    return (
        new Set(picks).size === picks.length &&
        picks.every((i) => Number.isInteger(i) && i >= 0 && i < candidates.length)
    );
}
export function completePlan(picks) {
    return validSelection(picks) && picks.length === actionCount && picks.every((i) => i < actionCount);
}
