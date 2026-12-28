import {
    EVENT
} from "./progress";
import {
    affectedClient
} from "./audit-policy";
import {
    closing
} from "./presentation";
import {
    recoveryStages
} from "./cycles";
export const STATIONS = ["Avant de sauvegarder", "Dans la base", "Fiche rouverte"];
export const FAULTS = ["Le logiciel arrondit la mesure avant de la ranger",
    "La base ne garde que deux chiffres après la virgule",
    "Le logiciel perd le dernier chiffre quand il rouvre la fiche"
];
export const REPAIRS = ["Garder les trois chiffres au moment du calcul",
    "Prévoir de la place pour trois chiffres après la virgule dans la base",
    "Lire les trois chiffres quand on rouvre la fiche"
];
export const SAMPLES = [20201, 19801, 20008];
export const SERIES = [
    ["J+8 à 14", 120, 0],
    ["J+15 à 21", 160, 0],
    ["J+22 à 30", 220, 1]
];
export const observedRate = 100 * SERIES.reduce((s, r) => s + r[2], 0) / SERIES.reduce((s, r) => s + r[1], 0);
export const checkpointCount = STATIONS.length;
export const checkpointsReady = game => game.probes.length === checkpointCount;
export function chain(raw, fault, repair = null) {
    let value = raw;
    return STATIONS.map((_, station) => {
        if (station === fault && repair !== fault) value = Math.round(value / 10) * 10;
        return value;
    });
}
export function retest(fault, repair) {
    return SAMPLES.map(raw => {
        const result = chain(raw, fault, repair).at(-1);
        return {
            raw,
            result,
            ok: raw === result
        };
    });
}
export const industrialOptions = [
    ["files", "Préparer le dossier et réserver les deux signatures de 8 h.", 1],
    ["roster", "Réorganiser l’équipe sur une autre série autorisée.", 2],
    ["ship", "Expédier une partie du lot isolé après un contrôle manuel.", 1],
    ["notify",
        "Informer les deux clients et confirmer avec eux le point de 8 h 30. Cette heure couvre les deux appels.",
        1
    ],
    ["prep", "Préparer le poste à vide, sans lancer la série.", 2],
    ["wait", "Attendre le retour qualité avant de prévenir le client.", 0]
];
export const AVAILABLE_HOURS = 4;
export const workload = ids => industrialOptions.reduce((sum, [id, , time]) => sum + (ids.includes(id) ? time : 0),
0);
export function planMistakes(ids) {
    const mistakes = [];
    const excess = workload(ids) - AVAILABLE_HOURS;
    if (excess > 0) mistakes.push("Vous avez prévu " + workload(ids) + " h pour " + AVAILABLE_HOURS +
        " h disponibles. Il faut libérer " + excess + " h.");
    if (ids.includes("ship")) mistakes.push(
        "Retirez l’expédition. Les pièces doivent rester isolées jusqu’aux deux signatures.");
    if (ids.includes("wait")) mistakes.push(
        "Retirez l’attente jusqu’à demain. Les deux clients comptent sur votre appel ce soir.");
    if (!ids.includes("notify")) mistakes.push(
        "Réservez une heure au total pour informer les deux clients et convenir du prochain point.");
    if (!ids.includes("files")) mistakes.push(
        "Réservez une heure pour préparer les documents et organiser les deux signatures.");
    const actions = ids.filter(id => id === "roster" || id === "prep");
    if (!actions.length) mistakes.push("Choisissez comment occuper les deux heures de production disponibles.");
    if (actions.length > 1) mistakes.push(
        "Gardez une seule des deux tâches de 2 h. L’équipe ne peut pas préparer le poste et produire une autre série ce soir."
        );
    return mistakes;
}
export function acceptablePlan(ids) {
    return planMistakes(ids).length === 0
}
export function planOutcome(ids) {
    if (!acceptablePlan(ids)) return "";
    return ids.includes("prep") ?
        "Les essais restent à l’heure. Convenez avec le second client d’un report de deux heures." :
        "La seconde série reste à l’heure. Prévenez le premier client que les essais débuteront deux heures plus tard.";
}
export function planFeedbackText(ids) {
    const issues = planMistakes(ids);
    return issues.length ? issues.join(" ") : "Les quatre heures sont couvertes. " + planOutcome(ids);
}
export function decisionHistory(game) {
    const first = game.events.findLastIndex(e => e.type === EVENT.PROPOSAL);
    if (first < 0) return {};
    const events = game.events.slice(first);
    const committee = events.findLast(e => e.type === EVENT.FINAL);
    const confirmed = events.slice(events.lastIndexOf(committee) + 1).findLast(e => e.type === EVENT.REASSESS);
    return {
        initial: events[0],
        committee,
        confirmed
    };
}
export function committeeResponse(game) {
    const {
        initial,
        committee,
        confirmed
    } = decisionHistory(game);
    if (!committee || !acceptablePlan(committee.plan) || !confirmed || !acceptablePlan(confirmed.plan)) return null;
    if (affectedClient(committee.plan) !== affectedClient(confirmed.plan)) return "revised";
    if (!acceptablePlan(initial.plan) || affectedClient(initial.plan) !== affectedClient(committee.plan) ||
        closing.some(([key, , , correct]) => initial.answers[key] !== correct && committee.answers[key] === correct))
        return "discussion";
    return "confirmed";
}
export function adaptedToCommittee(game) {
    return game.won && ["discussion", "revised"].includes(committeeResponse(game));
}
export function nextIssue(game) {
    return game.queues[game.step]?.[0]
}
export function resolvePending(game, key, valid) {
    const pending = new Set(game.queues[game.step]);
    if (valid) pending.delete(key);
    else pending.add(key);
    game.queues[game.step] = [...pending].sort((a, b) => recoveryStages[a] - recoveryStages[b]);
}
