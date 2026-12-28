import { h } from "vue";
import { awardsFor } from "../../domain/awards";
import { awardGroups, awardGuide, closingWords } from "../../domain/ceremony";
import { guardianLine } from "../../domain/decision-copy";
export function createCeremony(session) {
    function playerAwards() {
        return awardsFor(session.state, session.analysisOfPlan().efficient)
    }

    function trophyList() {
        const awards = playerAwards();
        const groups = awardGroups(awards).map(([title, items]) => [h("h3", null, [title]), h("ol", {
            "class": "trophies"
        }, [items.map(a => h("li", null, [h("b", null, ["★ ", a.title]), h("br"), a.reason]))])]);
        return [h("p", null, [awardGuide]), groups, h("p", null, [closingWords(awards)])];
    }

    function showTrophies() {
        const awards = playerAwards();
        session.displayAwards(awards.map(award => ({
            ...award,
            description: awardGroups([award])[0][0] + " · " + award.reason
        })));
        session.$("closingWords").textContent = guardianLine(session.state.batch);
        session.$("victory").querySelector(".awardCard").scrollTop = 0;
    }
    return {
        playerAwards,
        trophyList,
        showTrophies
    };
}
