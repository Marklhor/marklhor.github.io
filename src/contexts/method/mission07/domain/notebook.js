import { economicReasons, explainControl } from "./notebook-explanations";
import { CHECK_IDS, lastCheck } from "./audit-policy";
import { EVENT } from "./progress";
import { qualityFields } from "./quality-copy";
import { questionBank } from "./catalogue";
import { PROBE_TASKS, ruleParts } from "./specification";
import { latestSupplementary } from "./indicators";

const questions = {
    cost: "Quelle pénalité faut-il payer pour le retard choisi ?",
    average: "Quel est le coût moyen du report retenu ?",
    other: "Combien coûterait en moyenne l’autre option ?",
    revised: "Quel est le coût moyen du report des essais après le rappel ?",
    maximum: "Combien pourrait coûter le report des essais dans le pire des cas ?",
    breakEven: "À quelle probabilité les deux choix coûtent-ils autant en moyenne ?",
    files45: "Quelles mesures ont changé après la mise à jour ?",
    returnValue: "À J+52, quelles pièces sont hors tolérance ?",
    returnChanges: "À J+52, quelles valeurs le fichier a-t-il modifiées ?",
    finalValue: "À J+59, quelles pièces restent hors tolérance ?",
    finalChanges: "À J+59, quelles valeurs le fichier a-t-il modifiées ?",
    returnDecision: "À J+52, faut-il accepter cette version ?",
    finalDecision: "À J+59, que reste-t-il à faire avant la reprise ?",
    lab: "Que se passe-t-il quand le poste reprend le contrôle après l’incident ?",
    rows: "Les limites elles-mêmes et leurs voisines donnent-elles le bon verdict ?",
    packs: "Quels essais prouvent que la machine peut être présentée au client ?"
};

const guidance = {
    diagnosis: "Comparez la même mesure aux trois points de passage. La première valeur qui diffère de celle de l’instrument indique où chercher la cause.",
    diagnosisMeaning: "Après modification, rouvrez les trois fiches. Chaque valeur doit être identique à la mesure initiale, jusqu’au dernier chiffre.",
    lab: "Pendant la panne, la pièce reste bloquée. Après la reprise, 20,201 mm dépasse toujours la limite. Le journal doit contenir un seul enregistrement pour cet envoi.",
    rows: "Les deux limites sont incluses. Un millième de millimètre au-delà suffit à refuser la pièce.",
    evidence: "Le voyant peut rester identique alors que le fichier perd un chiffre. Conservez les mesures avant et après lecture et la version du logiciel.",
    independent: "Les deux lectures concordent et sont dans la plage autorisée, limites incluses.",
    uncertain: "Les deux lectures diffèrent. Même si chacune est acceptable, il faut retrouver la bonne mesure.",
    rejected: "Les deux lectures concordent, mais la mesure est hors tolérance. La pièce reste bloquée.",
    ...economicReasons,
    count37: "Les huit mesures sont identiques avant et après réouverture. Le fichier conserve chaque millième de millimètre.",
    update: "Une valeur différente suffit à suspendre la mise à jour. Si toutes les valeurs sont exactes, il reste à vérifier les deux voies de saisie et à obtenir les accords.",
    returnDecision: "Une seule mesure altérée suffit à bloquer l’installation. Si tout concorde, présentez les preuves aux signataires et gardez les pièces hors limites à part.",
    finalDecision: "La correction conserve les valeurs. Elle ne rend pas les pièces défectueuses conformes. Isolez-les et demandez les deux signatures."
};

export function cleanText(value) {
    return String(value ?? "").replace(/(\d+)\.(\d{3})\b/g, "$1,$2")
        .replace(/0 verdict\(s\) faux/g, "Toutes les décisions sont justes")
        .replace(/0 traces altérées après relecture/g, "Toutes les mesures sont restées exactes à la relecture")
        .replace(/0 différence\(s\)/g, "aucune différence")
        .replace(/0 écart\(s\)/g, "aucun écart")
        .replace(/(\d+) J\b/g, "$1 j").replace(/\s*—\s*/g, ", ").trim();
}

export function answerHistory(game) {
    const history = new Map();
    for (const event of game.events) {
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        for (const row of event.responses) {
            if (!row.key || row.pending) continue;
            const entry = history.get(row.key) ?? { validations: 0 };
            if (row.ok) entry.validations++;
            else {
                const answer = cleanText(row.chosen);
                const needsIds = ["returnValue", "finalValue", "returnChanges", "finalChanges", "files45"].includes(row.key);
                entry.firstError ??= needsIds && /^\d+$/.test(answer)
                    ? "Vous avez saisi « " + answer + " ». Il fallait indiquer les références des pièces."
                    : answer;
            }
            history.set(row.key, entry);
        }
    }
    return history;
}

function card(game, row, id) {
    const { key } = row;
    const title = questions[key] || row.title || qualityFields[key]?.[0] || questionBank[key]?.title ||
        PROBE_TASKS[key]?.title || ruleParts[key]?.title;
    const answer = key === "lab" && row.ok ? "La reprise a bien été vérifiée sur le banc." : row.chosen;
    return { key, id, title: cleanText(title), answer: cleanText(answer), reason: cleanText(explainControl(game, key, answer) || guidance[key] || row.why) };
}

export function supplementaryCards(game) {
    const done = latestSupplementary(game);
    return Object.entries(CHECK_IDS).filter(([key]) => done.has(key))
        .map(([key, id]) => card(game, lastCheck(game, key), id))
        .sort((a,b) => a.id.localeCompare(b.id, "fr", { numeric: true }));
}

export function correctionGroups(game, numberFor) {
    const history = answerHistory(game);
    const groups = game.reports.map((rows, step) => rows.filter(row => row.key)
        .map(row => card(game, row, numberFor(step, row.key))));
    for (const item of supplementaryCards(game)) groups[Number(item.id[1])-1].push(item);
    return groups.map(items => items.map(item => ({
        ...item, ...history.get(item.key),
        status: game.assisted.has(item.key) ? "Avec aide" : game.missed.has(item.key) ? "Rectifié" : "Validé"
    })));
}
