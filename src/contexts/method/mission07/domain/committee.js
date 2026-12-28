import {
    industrialOptions
} from "./rules";
import {
    closing
} from "./presentation";
export function planNames(ids) {
    return industrialOptions.filter(([id]) => ids.includes(id)).map(([, label]) => label).join(" ");
}
export function proposalText(proposal) {
    return closing.map(([key, , options]) => options[proposal.answers[key]]).join(" ") + " " + planNames(proposal
        .plan);
}
