import { nextTick, provide, inject } from "vue";
import { createWorkshop } from "../../application/workshop";
import { createDemoAttempts } from "../../domain/demonstration";
import { createPilot } from "./pilot";
import { createMission } from "./mission";
import { createNotebook } from "../../adapters/notebook";
import { useProgress } from "./progress";
import { storageCopy } from "../../domain/workshop.content";
const workshopKey = Symbol("workshop");
export const useWorkshop = () => inject(workshopKey);
export function provideWorkshop(root, controls) {
    const { session, modes } = createWorkshop({
        ...controls,
        confirmReset: () => confirm(storageCopy.reset),
        focus(selector, scroll = false) {
            nextTick(() => {
                const el = root.value?.querySelector(selector);
                el?.focus({
                    preventScroll: true,
                });
                if (scroll)
                    el?.scrollIntoView?.({
                        block: selector === ".workshop" ? "start" : "nearest",
                    });
            });
        },
    });
    // Le pilote appelle les commandes du dossier uniquement après le montage.
    const pilot = createPilot(session);
    const mission = createMission({
        get challengeMode() {
            return session.challengeMode;
        },
        focus: session.focus,
        openBook: session.openBook,
        InterventionController: pilot.InterventionController,
    });
    if (controls.demo) modes[0] = createDemoAttempts(session);
    const progress = controls.demo
        ? {}
        : useProgress(
              {
                  ...mission,
                  missions: session.missions,
                  reviews: session.reviews,
                  state: session.state,
                  labs: session.labs,
                  restart: controls.restart,
              },
              modes,
          );
    const notebook = createNotebook(session);
    const workshop = Object.assign(session, pilot, mission, progress, notebook, {
        demo: controls.demo,
        PilotPanel: (props) => pilot.InterventionView.render(props.state),
    });
    provide(workshopKey, workshop);
    return workshop;
}
