import {
    EVENT
} from "./progress";
import {
    planFeedbackText
} from "./rules";
export function planningAdvice(game) {
    const failed = game.events.findLast(e => e.type === EVENT.DECISION && !e.exploration && e.errors.includes(
        "schedule"));
    return failed?.plan ? planFeedbackText(failed.plan) : "";
}
