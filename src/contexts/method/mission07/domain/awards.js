import {
    EVENT,
    emitEvent
} from "./progress";
import {
    closedControl
} from "./acceptance";
import {
    acceptablePlan,
    adaptedToCommittee,
    committeeResponse
} from "./rules";
import {
    PROBE_KEYS
} from "./specification";
import {
    transferKeys
} from "./inquiry";
import {
    reception,
    lastCheck
} from "./audit-policy";
import {
    adaptationText
} from "./quality-copy";
export function negotiation(events) {
    const first = events.findIndex(e => e.type === EVENT.SIGNED);
    if (first < 0) return null;
    return events.slice(0, first).some(e => e.type === EVENT.REJECTED) ? "revised" : "direct";
}
export function beginTrial(game, hypothesis, repair) {
    const previous = game.events.findLast(e => e.type === EVENT.PLAN);
    if (previous && previous.fault === game.fault && previous.hypothesis === hypothesis) {
        if (previous.repair === repair) return;
        game.revision++;
    } else {
        game.cycle++;
        game.revision = 1;
    }
    emitEvent(game, EVENT.PLAN, {
        hypothesis,
        repair
    });
}
export function sameTrial(event, game) {
    return event.cycle === game.cycle && event.revision === game.revision && event.fault === game.fault;
}
export function cycleRecords(events) {
    const records = [];
    for (const event of events) {
        if (event.type === EVENT.PLAN) {
            records.push({
                ...event,
                attempts: 0
            });
            continue;
        }
        const trial = records.at(-1);
        if (!trial || !sameTrial(event, trial)) continue;
        switch (event.type) {
            case EVENT.RETEST:
                trial.attempts++;
                trial.passed = event.success && event.identified;
                if (!trial.passed) trial.compared = trial.explained = trial.held = trial.verified = false;
                break;
            case EVENT.COMPARISON:
                trial.compared = trial.passed;
                break;
            case EVENT.INTERPRETED:
                trial.explained = trial.compared;
                break;
            case EVENT.HOLD:
                trial.held = trial.passed;
                trial.verified = false;
                break;
            case EVENT.EXPORT_OK:
                trial.verified = trial.passed && trial.explained;
                break;
            case EVENT.FINAL:
                if (trial.verified) trial.completed = true;
                break;
        }
    }
    return records;
}
export function demonstratedCycle(game) {
    const {
        answers
    } = game;
    return game.won && game.followUp && closedControl(game) && answers.prevention === CONTROL_POLICY.prevent &&
        answers.release === CONTROL_POLICY.signatures && acceptablePlan(game.plan) &&
        cycleRecords(game.events).some(record => record.completed);
}
export const PERSEVERANCE_STEPS = 2;
export function persevered(game) {
    const recovered = new Set();
    const failed = new Set();
    for (const event of game.events) {
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        if (event.errors.length) failed.add(event.step);
        if (event.passed && !event.checkpoint && !event.automatic && failed.has(event.step)) recovered.add(event
        .step);
    }
    return recovered.size >= PERSEVERANCE_STEPS;
}
export function firstDecision(game, key) {
    return game.events.find(e => e.type === EVENT.DECISION && e.responses.some(r => r.key === key))?.responses;
}
export function autonomous(game) {
    const first = firstDecision(game, "independent");
    return !game.events.some(e => e.type === EVENT.HELP && !e.exploration) && first && PROBE_KEYS.every(key => game
        .events.some(e => e.responses?.some(r => r.key === key && r.ok)));
}
export function mastered(game) {
    const first = firstDecision(game, transferKeys[0]);
    return first && transferKeys.every(key => first.some(r => r.key === key && r.ok));
}
export function selfCorrected(game) {
    const failed = new Set();
    for (const event of game.events) {
        if (event.type !== EVENT.DECISION || event.exploration) continue;
        if (!event.automatic && event.responses.some(r => r.ok && failed.has(r.key) && !game.assisted.has(r.key)))
            return true;
        event.errors.forEach(key => failed.add(key));
    }
    return false;
}
export function architect(game) {
    return game.lab && ["lab", "rows", "packs"].every(key => game.reports.flat().some(r => r.key === key && r.ok) && !
        game.assisted.has(key));
}
export const AWARDS = [
    ["guardian", "Gardien des écarts",
        "Vous avez mené les huit étapes jusqu’au bout et défendu votre décision devant le comité.", () => true
    ],
    ["independent", "Autonomie",
        "Vous avez résolu les trois cas indépendants sans appliquer de correction automatique pendant la mission. Les essais personnels sont permis.",
        autonomous
    ],
    ["growth", "Progression", "Vous avez corrigé vous-même une décision après un premier échec.", selfCorrected],
    ["mastery", "Maîtrise · enquête inédite",
        "Dès la première validation, vous avez identifié les bonnes pièces et justifié votre programme dans les deux sens.",
        mastered
    ],
    ["cycle", "Maître du PDCA",
        "Vous avez identifié la cause, testé la réparation, expliqué les écarts aux limites et contrôlé la nouvelle version à J+45.",
        demonstratedCycle
    ],
    ["architecture", "Concepteur de solutions robustes",
        "Vous avez démontré la reprise du poste, testé les limites et couvert le risque de panne.", architect
    ],
    ["adapt", "Capacité d’écoute et d’adaptation",
        "Vous avez revu votre avis ou votre planning après la discussion avec le comité.", g =>
        adaptedToCommittee(g)
    ],
    ["reasoned", "Décision argumentée", "Vous avez comparé les coûts après le rappel et confirmé votre choix.",
        g => committeeResponse(g) === "confirmed"
    ],
    ["rigorous", "Validation rigoureuse",
        "Vous avez vérifié les deux modes de transmission et demandé une autorisation avant l’installation.", g =>
        reception(g.batch, g.pairs) === "approve" && ["files45", "update", "method", "routes"].every(k =>
            lastCheck(g, k)?.ok && !g.missed.has(k))
    ],
    ["hold", "Vigilance terrain", "Vous avez maintenu le lot à l’écart jusqu’aux signatures.", vigilant],
    ["budget", "Stratège des essais",
        "Vous avez couvert les risques en respectant le budget et le délai des essais sur banc.", (_,
        efficient) => efficient
    ],
    ["direct", "Négociateur",
        "Votre première proposition a obtenu un accord sur les essais, le prix et le délai.", g => negotiation(g
            .events) === "direct"
    ],
    ["revised", "Conciliateur",
        "Vous avez obtenu un accord après un refus en tenant compte des contraintes du client.", g => negotiation(
            g.events) === "revised"
    ],
    ["regression", "Chasseur de régressions",
        "Vos essais ont montré qu’une modification pouvait casser une fonction existante.", g => g.events.some(
            e => e.type === EVENT.REGRESSION)
    ],
    ["persevere", "Persévérance terrain",
        "Vous avez surmonté des difficultés dans au moins deux étapes et validé vous-même la suite.", persevered
    ]
].map(([id, title, reason, eligible]) => ({
    id,
    title,
    reason,
    eligible
}));
export function awardsFor(game, efficient) {
    if (!game.won) return [];
    return AWARDS.filter(a => a.eligible(game, efficient)).map(a => describeAward(a, game));
}
export function distinctions(game, efficient) {
    return awardsFor(game, efficient).map(a => a.title)
}
export const CONTROL_POLICY = {
    prevent: 0,
    signatures: 2,
    quarantine: 1
};
export function vigilant(game) {
    return game.holds.length > 0 || (game.proposal?.answers.verdict === CONTROL_POLICY.quarantine &&
        game.answers.release === CONTROL_POLICY.signatures && !game.missed.has("release") && !game.assisted.has(
            "release"));
}
export function describeAward(award, game) {
    if (award.id === "adapt") return {
        ...award,
        reason: adaptationText[committeeResponse(game)]
    };
    if (award.id === "regression" && game.events.some(e => e.type === EVENT.REGRESSION && e.source === "reference"))
        return {
            ...award,
            reason: "Vous avez repéré qu’une mesure fidèle à J+37 avait changé après la mise à jour. Vous avez suspendu l’installation."
        };
    if (award.id === "hold") return {
        ...award,
        reason: game.holds.length ?
            "Vous avez repéré les écarts et bloqué le lot avant de refaire les essais." :
            "Vous avez prévu de garder le lot isolé dès votre première proposition, même avec huit mesures fidèles."
    };
    if (award.id === "persevere" && game.events.some(e => e.type === EVENT.HELP && !e.exploration))
        return {
            ...award,
            reason: "Vous avez utilisé une aide pendant la mission et validé vous-même la reprise de deux étapes après une erreur."
        };
    return award;
}
