import { createApp } from "vue";

import App from "./app/App.vue";

import router from "./app/router";

/* Noyau partagé (core) : styles dans l'ordre de cascade volontaire
   tokens -> reset -> base -> layout -> composants. */
import "./core/styles/00-tokens.css";
import "./core/styles/01-reset.css";
import "./core/styles/02-base.css";
import "./core/styles/03-layout.css";
import "./core/styles/04-components.css";

/* Progressive enhancement : sans JS aucun contenu n'est caché, avec JS on
   active les états d'animation (.reveal, fallback progressbar…). */
document.documentElement.classList.add("js");

createApp(App).use(router).mount("#app");
