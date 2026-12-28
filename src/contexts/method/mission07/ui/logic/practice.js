import { practiceText as copyText } from "../../domain/messages";
export function createPractice(session) {
    function isExercise(key) {
        return Object.values(session.transferCases).some(t => t.key === key || t.key + copyText.meaning === key);
    }
    return {
        isExercise
    };
}
