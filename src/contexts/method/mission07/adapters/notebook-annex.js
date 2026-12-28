import { diagnosticResult } from "../domain/notebook-explanations";
import { escapeText as text, orbit, table } from "./notebook-view";
import { correctionGroups } from "../domain/notebook";
import { campaigns, evidenceTable, experimentRows } from "../domain/notebook-summary";
import { mm, names, personal, packs, money, LIMIT } from "../domain/domain";
import { CASES } from "../domain/inquiry";
import { PROBES } from "../domain/specification";
import { CHECK_IDS } from "../domain/audit-policy";
import { EVENT } from "../domain/progress";

const chapter = (number, title) => `${orbit}<p class="label">${text(number)}</p><h1>${text(title)}</h1>`;

function evidence(game) {
    const trials = campaigns(game);
    const headers = trials.map(([day]) => day);
    const measurements = game.batch.map(({id,raw}) => [id, mm(raw),
        ...trials.map(([,trial]) => mm(trial.rows.find(row => row.id === id).file))]);
    const pairs = trials.flatMap(([day,trial]) => trial.pairs.map(row =>
        [day, mm(row.raw), mm(row.instrument), mm(row.imported)]));
    return `<section class="sheet" id="proofs">${chapter("05 / Annexe technique","Le fichier garde-t-il la valeur d’origine ?")}
        <p>Pour chaque numéro, lisez la ligne de gauche à droite. Un changement du dernier chiffre suffit à suspendre la mise à jour. Toutes les valeurs sont en millimètres.</p>
        ${table([["Pièce","Départ",...headers],measurements])}
        <h2>Une même mesure, deux chemins</h2>
        <p>Comparez la lecture directe de l’instrument avec l’import du fichier. Deux résultats identiques peuvent tous les deux être faux. La colonne « Départ » sert de référence.</p>
        ${table([["Jour","Départ","Instrument","Import"],pairs])}
        <h2>Les huit essais de J+37</h2>
        ${table([["Départ","Après réouverture","Contrôle"], game.proof.map(row =>
            [mm(row.n),mm(row.exported),row.ok ? "Fidèle" : "Écart"])])}
        </section>`;
}

function experiments(game) {
    const messages = CASES[game.caseIndex].map(([id,value],i) => [i+1,id,mm(value)]);
    const probes = PROBES[game.caseIndex].map(([id,x,y]) => [id,mm(x),mm(y)]);
    const ids = game.experiments[0].result.map(([id]) => id);
    const byId = game.experiments.map((trial,i) => [i+1,...ids.map(id => trial.result.find(row=>row[0]===id)?.[2])]);
    return `<section class="sheet" id="messages">${chapter("06 / Enquête informatique","Messages reçus")}
        <p>Une pièce peut envoyer plusieurs messages. Pour savoir si l’ordre de réception influence la décision, relevez les numéros et rejouez la série dans l’autre sens.</p>
        ${table([["Arrivée","Pièce","Mesure (mm)"], messages])}
        <h2>Prévision et observation</h2>
        ${table([["Essai","Prévision","Références acceptées"],experimentRows(game.experiments)])}
        <h2>Décisions par pièce</h2>
        ${table([["Essai",...ids],byId])}
        <h2>Trois nouveaux cas à départager</h2>
        ${table([["Référence","Lecture 1 (mm)","Lecture 2 (mm)"],probes])}
        <p class="note">Retrouvez la justification de chaque décision dans les corrigés Q8.17 à Q8.19.</p>
        </section>`;
}

function distinctions(game, awards) {
    const trials = game.events.filter(event => event.type === EVENT.RETEST);
    return `<section class="sheet" id="journal">${chapter("07 / Bilan détaillé","Pourquoi ces distinctions ?")}
        <div class="badges">${awards.map(({title, reason}) => `<div class="badge"><b><span>★</span>${text(title)}</b><small>${text(reason)}</small></div>`).join("")}</div>
        <h2>Journal du diagnostic à J+7</h2>
        ${table([["Cycle","Cause trouvée","Mesures fidèles","Ce que montre l’essai"],trials.map(row=>[row.cycle+"."+row.revision,
            row.identified ? "Oui" : "À revoir",row.rows.filter(r=>r.ok).length+" / "+row.rows.length, diagnosticResult(row)])])}
        <p>Je vérifie deux choses séparément. Ai-je compris où la mesure change ? Ma correction conserve-t-elle tous les chiffres quand je rejoue les essais ?</p>
        <h2>Lire les corrigés</h2>
        <p>Chaque fiche présente votre réponse finale et le raisonnement qui la justifie. Une première erreur reste visible après correction. Une revalidation confirme une réponse déjà acceptée et ne rapporte aucun point supplémentaire.</p>
        <p class="note">Les identifiants en lettres repèrent les contrôles complémentaires. Les exercices V sont proposés après une aide. Les jours indiquent le temps écoulé dans la simulation.</p></section>`;
}

function correction(item, game, session) {
    const {id,key,title,status,answer,reason,firstError,validations} = item;
    const label = CHECK_IDS[key] ? "Contrôle" : "Question";
    const repeated = validations > 1 ? " · " + (validations-1) + (validations===2 ? " revalidation" : " revalidations") : "";
    const error = firstError && firstError !== answer ? `<p class="revisit"><strong>Premier essai</strong> · ${text(firstError)}</p>` : "";
    const header = `<h3><span class="tag">${text(id)} · ${text(status+repeated)}</span>${text(title)}</h3>`;
    let body = `<p><strong>Votre réponse</strong> · ${text(answer)}</p><p class="reason"><strong>Pourquoi</strong> · ${text(reason)}</p>`;
    if (key === "rows") {
        body = table([["Diamètre (mm)","Prévision","Résultat","Attendu"],evidenceTable(game.rows,session.runRule)]) +
            `<p>${text(reason)}</p>`;
    }
    if (key === "packs") {
        const chosen = game.answers.packs.map(i=>packs[i]).map(([name,proof,cost,days])=>[name,proof,money(cost),days]);
        const estimate = session.estimate();
        body = table([["Essai retenu","Preuve recherchée","Prix","Jours"],chosen]) +
            `<p>Solution et coordination comprises, votre plan coûte ${text(money(estimate.cost))} sur ${text(money(LIMIT.money))}. Il prend ${estimate.days} jours sur ${LIMIT.time}.</p>
            <p>Un test au centre de la plage ne suffit pas. Vérifiez aussi les valeurs limites, la relecture des mesures et le blocage en cas de panne ou de saisie invalide.</p>`;
    }
    return `<article aria-label="${label} ${text(id)}">${header}${error}${body}</article>`;
}

function practiceNote(group) {
    const source = group.find(item => item.status === "Avec aide" && ["type0", "type1", "type2"].includes(item.key));
    if (source) return `<aside class="box"><b>Après l’aide en ${text(source.id)} · À vous de jouer, hors score</b>
        <p>Un opérateur veut comprendre chaque refus. Le contrat impose d’afficher le motif en moins de deux secondes. Le fournisseur ajoute un bandeau rouge. Où sont le besoin, l’exigence et la solution ?</p>
        <p><strong>Corrigé</strong> · Comprendre le refus est le besoin. Le motif et le délai sont vérifiables, donc exigés. Le bandeau est une solution possible. Sans motif lisible, sa couleur ne suffit pas.</p></aside>`;
    const checks = group.filter(item => item.id.startsWith("V"));
    const assisted = group.filter(item => item.status === "Avec aide");
    if (!checks.length || !assisted.length) return "";
    const ids = items => text(items.map(item => item.id).join(", "));
    return `<p class="note">Après l’aide en ${ids(assisted)}, vous avez traité un nouvel exercice en deux questions (${ids(checks)}).</p>`;
}

const subheadings = {
    "Q8.8a": "01 · Les conséquences du retard",
    "Q8.8e": "02 · Le coût moyen et le risque de rappel",
    "Q8.8i": "03 · Le seuil d’équilibre et le budget maximal",
    "Q8.E": "Enquête sur les messages",
    "Q8.F1": "J+45 · Vérifier la mise à jour",
    "Q8.F7": "J+52 · Contrôler la correction",
    "Q8.F10": "J+59 · Décider de la reprise"
};

export function annexView(game, session, awards) {
    const groups = correctionGroups(game, session.numberFor);
    const sections = groups.map((group,i) => {
        const [first, ...entries] = group.map(item => {
            const heading = subheadings[item.id];
            const className = item.key === "files45" && game.refusal && game.recheck ? "topic follow-up" : "topic";
            return (heading ? "<h3 class='" + className + "'>" + heading + "</h3>" : "") + correction(item, game, session);
        });
        return `<section id="step-${i+1}" class="corrections"><div class="opening"><h2>${i+1} · ${text(names[i])}</h2>
            <p class="note">${text(personal[i])}</p>${first ?? ""}</div>${entries.join("")}${practiceNote(group)}</section>`;
    });
    const index = groups.map((group,i) => `<a href="#step-${i+1}"><b>0${i+1}</b>${text(names[i])} · ${group.length}</a>`).join("");
    return evidence(game) + experiments(game) + distinctions(game, awards) +
        `<section class="sheet" id="answers">${chapter("08 / Fiches de correction","Mes réponses et leurs corrigés")}
        <nav aria-label="Corrigés par étape">${index}</nav>${sections.join("")}</section>`;
}
