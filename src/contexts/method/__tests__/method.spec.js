import { describe, expect, it } from "vitest";
import { InterventionLab as lab } from "../domain/simulation";
import { routes } from "../index";
import { site } from "../../../core/domain";

function passingPrototype() {
    const pilot = lab.initial();
    Object.assign(pilot.config, { refresh: true, identity: true, unique: true, confirm: true });
    lab.runSuite(pilot);
    return pilot;
}

describe("Ma méthode de travail", () => {
    it("propose la même route dans le menu et le pied de page", () => {
        for (const links of [site.menu.items, site.footer.groups.flatMap((group) => group.links)]) {
            expect(links.filter((link) => link.to === routes[0].path)).toHaveLength(1);
        }
    });

    it("rejoue une anomalie manuelle même si le visiteur ne l’enregistre pas", () => {
        const pilot = passingPrototype();
        expect(lab.ready(pilot)).toBe(true);
        pilot.custom.scenario = lab.Scenario.returnUpdated;
        lab.observe(pilot);
        expect(lab.ready(pilot)).toBe(false);
        pilot.custom.scenario = lab.Scenario.switchFile;
        const series = lab.runSuite(pilot);
        expect(series.faults).toEqual([lab.Failure.obsolete]);
        expect(pilot.saved).toHaveLength(0);
        lab.revise(pilot);
        pilot.config.latest = true;
        lab.runSuite(pilot);
        expect(lab.corrected(pilot, pilot.observations[0])).toBe(true);
    });

    it("exige un avis favorable et une mesure suffisante avant généralisation", () => {
        const pilot = passingPrototype();
        pilot.ack = true;
        expect(lab.accepted(pilot)).toBe(false);
        pilot.config.receiptVisible = true;
        lab.runSuite(pilot);
        pilot.ack = true;
        expect(lab.accepted(pilot)).toBe(true);
        pilot.receipt = 1;
        pilot.score = lab.survey(pilot).count;
        expect(lab.canDeploy(pilot)).toBe(false);
    });
});
