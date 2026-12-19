import { createApp, h, ref } from "vue";
import TechIconList from "./src/contexts/home/ui/components/TechIconList.vue";
import { techIcons } from "./src/contexts/home/domain/home.content.js";
import {
  createPhiMotion,
  MarklhorTheme,
} from "./vendor/phimotion-course/src/index.js";
window.hosts = {};
window.mountHost = async (id) => {
  const host = document.getElementById(id);
  if (location.search === "?vue") {
    const interactive = ref(true);
    const app = createApp({
      render: () =>
        h(TechIconList, { icons: techIcons, interactive: interactive.value }),
    });
    app.mount(host);
    const toggle = () => host.querySelector("button:not(.pm-game)");
    window.hosts[id] = {
      pause: () => toggle().click(),
      play: () => toggle().click(),
      state: () => (toggle().classList.contains("play") ? "paused" : "playing"),
      disable: () => (interactive.value = false),
      enable: () => (interactive.value = true),
      free: () => host.querySelector(".pm-game").click(),
      destroy: () => app.unmount(),
    };
  } else {
    host.className = "skills-stage";
    const root = document.createElement("ul");
    root.className = "tech-icons";
    root.style.setProperty("--columns", "18");
    host.append(root);
    await Promise.all(
      techIcons.slice(0, 18).map(async (icon) => {
        const li = document.createElement("li"),
          img = new Image();
        li.className = "tech-icons__box";
        img.className = "tech-icons__icon";
        img.alt = icon.alt;
        img.src = icon.src;
        li.append(img);
        root.append(li);
        await img.decode();
      }),
    );
    const engine = createPhiMotion(root, {
      seed: id === "a" ? 42 : 9,
      fragmentReturn: { enabled: true },
      cloudInteraction: { enabled: true },
      durationMs: id === "a" ? 2600 : 1800,
      theme: id === "a" ? MarklhorTheme : [...MarklhorTheme].reverse(),
    });
    window.hosts[id] = {
      pause: engine.pause,
      play: engine.play,
      state: engine.getState,
      free: () => engine.setFreePlay(true),
      disable: () => engine.setInteractive(false),
      enable: () => engine.setInteractive(true),
      destroy() {
        engine.destroy();
        root.remove();
      },
    };
  }
};
for (const id of ["a", "b"]) window.mountHost(id);
