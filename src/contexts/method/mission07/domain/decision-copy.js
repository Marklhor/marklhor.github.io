import {
    hasReferenceLoss
} from "./quality";
import {
    differences,
    TECHNICIAN,
    DELAYS,
    delayScenario,
    affectedClient,
    lastCheck,
    EXPENSE_LIMIT
} from "./audit-policy";
import {
    outsideIds
} from "./acceptance";
import {
    decisionHistory
} from "./rules";
import {
    returnCopy
} from "./quality-copy";
export const GUARDIAN_LINES = Object.freeze({
    reference: "Vous avez retrouvé une erreur sur des mesures que je savais traiter. Bien vu !",
    discovery: "Mes huit essais étaient au vert. Vous avez repéré les écarts sur les mesures importées. Bien joué !",
    clean: "Vous avez vérifié jusqu’au dernier chiffre, même pour les pièces refusées. Le dossier peut partir pour signature !"
});
export function guardianLine(batch) {
    if (hasReferenceLoss(batch)) return GUARDIAN_LINES.reference;
    return differences(batch).length ? GUARDIAN_LINES.discovery : GUARDIAN_LINES.clean;
}
export function technicianBrief() {
    return "Le technicien est réservé pour les essais du premier client. Si vous décalez ces essais, il risque de ne plus être disponible. Le fournisseur estime ce risque à " +
        (TECHNICIAN.missProbability * 100) + " %. Une nouvelle intervention ajouterait " + TECHNICIAN.extraCost +
        " € au retard. Si vous maintenez les essais à l’heure, sa présence est garantie. Les deux options sont recevables avec l’accord du responsable.";
}
export function delayComparison(plan) {
    return Object.keys(DELAYS).map(client => {
        const label = client === "client1" ? "Décaler les essais" : "Décaler la seconde livraison";
        const values = delayScenario(client);
        return label + (affectedClient(plan) === client ? " (votre choix)" : "") + " · coût direct " + values
            .direct + " €, coût moyen " + values.average + " €, maximum " + values.worst + " €.";
    });
}
export function resultLabels(label, result) {
    return [
        [label, result.passed + "/" + result.total],
        ["Du premier coup", result.direct],
        ["Corrigées par vous", result.corrected],
        ["Avec accompagnement", result.assisted]
    ];
}
export function returnEvidence(game) {
    return "Fiches hors limites · " + outsideIds(game.recheck.rows).join(", ") + ". " + lastCheck(game, game.refusal ?
        "finalDecision" : "returnDecision").chosen;
}
export function personalReview(game) {
    const {
        committee,
        confirmed
    } = decisionHistory(game);
    const before = affectedClient(committee.plan);
    const after = affectedClient(confirmed.plan);
    const gap = confirmed.estimates[before].average - confirmed.estimates[after].average;
    const planning = before === after ?
        "Vous avez maintenu les essais à l’heure après avoir recalculé les deux coûts." :
        "Après le rappel, vous avez décalé la livraison plutôt que les essais. Avec le risque actualisé, ce changement réduit le coût moyen prévu de " +
        gap + " €.";
    const spending = "Avec un plafond de " + EXPENSE_LIMIT + " €, reporter les essais exposait à une facture de " +
        delayScenario("client1").worst + " €.";
    const control = game.missed.has("update") ?
        "À J+45, vous avez rectifié votre premier avis après avoir relu les mesures." :
        game.recheck ? "À J+45, vous avez suspendu la mise à jour dès votre première décision." :
        "À J+45, vous avez demandé les signatures après avoir vérifié les deux voies.";
    return [planning, spending, control, ...(game.refusal ? ["J+52 · " + returnCopy[game.refusal.scenario]] : [])]
        .join(" ");
}
