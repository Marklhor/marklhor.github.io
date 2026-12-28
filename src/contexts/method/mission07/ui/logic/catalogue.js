import { catalogueText as copyText } from "../../domain/messages";
import { questionBank } from "../../domain/catalogue";
import { orderLesson } from "../../domain/inquiry";
export function createCatalogue(session) {
    function questionView(key) {
        const item = questionBank[key];
        return session.ask(key, item.title, item.answers.map(a => a.label));
    }

    function assessQuestion(key, check) {
        const answer = questionBank[key].answers[session.val(key)] ?? {
            ok: false,
            why: copyText.choisissezUneReponse
        };
        const proof = key === "refactor" ? session.state.regression?.every(row => row.actual === row.expected) :
            key === "patch" ? session.state.proof.every(row => row.ok) : true;
        const details = key === "order" ? " " + orderLesson(session.auditRows()) : key === "patch" ?
            copyText.ecartsObserves + session.state.proof.filter(row => !row.ok).length + "." : "";
        check(key, answer.ok && !!proof, answer.why + details);
    }
    return {
        questionView,
        assessQuestion
    };
}
