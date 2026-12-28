import { h } from "vue";
import GuardianScene from "../GuardianScene.vue";
import { voiceText } from "../../domain/messages";

export function createGuardian(session) {
    let level = 0;
    function scene(nextLevel) {
        level = nextLevel;
        session.show(session.$("scene"), h(GuardianScene, { level }));
    }
    function portrait() {
        return h("svg", { viewBox: "150 5 180 170", "aria-hidden": true }, [h(GuardianScene, { level, compact: true })]);
    }
    function showVictoryScenes() {
        session.show(session.$("scene"), h(GuardianScene, { victory: true }));
        session.show(session.$("podium"), h("svg", {
            viewBox: "0 0 480 206", role: "img", "aria-label": voiceText.leGardienDesEcartsDitYouWin
        }, [h(GuardianScene, { victory: true, glow: "winGlow" })]));
    }
    return { scene, portrait, showVictoryScenes };
}
