import { voiceText as copyText } from "../../domain/messages";
import { specialty } from "../fragments/review";
import voiceUrl from "../guardian.wav?url";
export function createVoice(session) {
    function bindVoice() {
        const dialog = session.$("victory"),
            podium = session.$("podium"),
            audio = new Audio();
        audio.src = voiceUrl;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)");
        let silent = false;
        const setSound = enabled => {
            silent = !enabled;
            session.soundIcon(enabled);
            audio.muted = silent;
            session.$("muteWin").textContent = silent ? copyText.sonCoupe : copyText.sonActive;
            session.$("muteWin").setAttribute("aria-pressed", String(silent));
        };

        function stop() {
            audio.pause();
            audio.currentTime = 0;
            for (const area of [podium, session.$("scene")]) area.getAnimations({
                subtree: true
            }).forEach(a => a.cancel())
        }

        function play(withSound) {
            stop();
            session.$("audioInfo").textContent = "";
            const skip = reduce.matches || session.$("scene").classList.contains("stopped");
            for (const svg of [podium.querySelector("svg"), session.$("scene")]) {
                const robot = svg.querySelector(".float"),
                    shade = svg.querySelector("ellipse");
                const bubble = svg.querySelector(".bubble");
                if (!skip) {
                    const frames = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({
                        transform: "translate(" + (-190 + 15 * i) + "px," + (i % 2 ? -6 : 0) + "px)"
                    }));
                    robot.animate(frames, {
                        duration: 1120,
                        easing: "ease-in-out",
                        fill: "both"
                    });
                    shade.animate(frames.map(f => ({
                        transform: f.transform.replace("-6px", "0px")
                    })), {
                        duration: 1120,
                        easing: "ease-in-out",
                        fill: "both"
                    });
                    for (const leg of svg.querySelectorAll(".leg")) {
                        const offset = leg.classList.contains("left") ? 0 : 140;
                        leg.animate([{
                            transform: "translateY(0)"
                        }, {
                            transform: "translateY(-8px)"
                        }, {
                            transform: "translateY(0)"
                        }], {
                            duration: 280,
                            iterations: offset ? 3 : 4,
                            delay: offset
                        });
                    }
                    bubble.style.transformOrigin = "251px 96px";
                    bubble.animate([{
                        opacity: 0,
                        transform: "scale(.15)"
                    }, {
                        opacity: 1,
                        transform: "scale(1.09)"
                    }, {
                        opacity: 1,
                        transform: "scale(1)"
                    }], {
                        delay: 1020,
                        duration: 320,
                        fill: "both"
                    });
                    svg.querySelectorAll(".spark").forEach((el, i) => el.animate([{
                        opacity: 0,
                        transform: "translateY(20px)"
                    }, {
                        opacity: 1,
                        offset: .25
                    }, {
                        opacity: 0,
                        transform: "translateY(-36px)"
                    }], {
                        delay: 1060 + i % 6 * 70,
                        duration: 1150,
                        fill: "both"
                    }))
                }
            }
            if (withSound && !silent) {
                audio.currentTime = skip ? 1.05 : 0;
                audio.play().catch(e => {
                    if (e.name !== "AbortError") session.$("audioInfo").textContent =
                        copyText.cliquezSurRejouerAvecLaVoixPour
                });
            }
        }

        function show() {
            session.showVictoryScenes();
            session.$("scene").setAttribute("aria-label", copyText.leGardienDitYouWin);
            session.$("awardTitle").textContent = specialty();
            session.$("winStatus").textContent = copyText.mission074BoucliersNeutralises;
            session.showTrophies();
            session.$("leave").textContent = copyText.voirMonBilan;
            dialog.showModal();
            play(true);
        }
        session.$("speak").onclick = () => {
            setSound(true);
            play(true)
        };
        session.$("muteWin").onclick = () => setSound(silent);
        session.$("leave").onclick = () => dialog.close();
        session.$("sound").onclick = () => setSound(silent);
        dialog.onclose = () => {
            stop();
            session.host.querySelector(".hero").scrollIntoView({
                block: "start"
            });
            play(false);
        };
        session.celebrate = show;
        session.stop = stop;
    }
    return {
        bindVoice
    };
}
