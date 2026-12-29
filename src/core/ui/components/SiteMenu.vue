<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

import { useRoute } from "vue-router";

import { site } from "../../domain";
import { useAppInstall } from "../composables/useAppInstall";
import MarklhorActionButton from "./MarklhorActionButton.vue";
import InstallHelp from "./InstallHelp.vue";

/* ==========================================================================
   Menu plein page + son bouton d'accès, 100% Vue :
   - un vrai <button> (aria-expanded / aria-controls) à la place du hack
     checkbox + label ;
   - l'overlay est téléporté au body et animé par <Transition> (v-if) ;
   - style conservé : page complète, fixe, liste centrée, police display
     (celle de « PATRICK NARDI »), entrées en cascade (keyframes pop).
   Empilement : page < header(10) < progressbar(30) < menu(40) < burger(50)
   -> le header passe SOUS le menu ouvert mais reste AU-DESSUS de la page.
   Les libellés et entrées viennent du domaine (core/domain/site.content.js).
   ========================================================================== */
const route = useRoute();
const emit = defineEmits(["open"]);

const open = ref(false);
const { installed, canInstall, install } = useAppInstall();
const help = ref(null);
const installLabel = computed(() => canInstall.value ? site.menu.install : site.menu.installHelp);

async function requestInstallation() {
    if (!canInstall.value) return help.value?.show();
    try {
        await install();
    } catch {
        help.value?.show();
    }
}

const menu = site.menu.items;

const burgerLabel = computed(() => (open.value ? site.menu.burger.close : site.menu.burger.open));

const isActive = (item) => item.to && route.path === item.to;

/* Menu ouvert = plein écran : bloque le scroll de la page. */
watch(open, (value) => {
    const root = document.documentElement;
    if (value) emit("open");
    root.classList.toggle("menu-has-scrollbar", value && window.innerWidth > root.clientWidth);
    root.classList.toggle("menu-open", value);
});

function onKeydown(event) {
    if (event.key === "Escape" && open.value) open.value = false;
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
    window.removeEventListener("keydown", onKeydown);
    document.documentElement.classList.remove("menu-open", "menu-has-scrollbar");
});
</script>

<template>
    <Teleport to="body">
        <!-- Le burger est téléporté AVEC le menu : son z-50 (niveau body) reste
             au-dessus du menu (z-40), donc toujours cliquable pour fermer. -->
        <button
            type="button"
            class="nav__burger"
            :class="{ 'is-open': open }"
            aria-controls="nav-menu"
            :aria-expanded="open"
            :aria-label="burgerLabel" :title="burgerLabel"
            @click="open = !open"
        >
            <span></span>
        </button>

        <Transition name="menu">
            <nav v-if="open" class="nav__menu" id="nav-menu" :aria-label="site.menu.ariaLabel">
                <ul class="nav__menu__list">
                    <li v-for="(item, index) in menu" :key="item.label" :class="{ active: isActive(item) }" :style="{ '--menu-index': index }">
                        <router-link
                            v-if="item.to"
                            :to="item.to"
                            :aria-current="isActive(item) ? 'page' : undefined"
                            @click="open = false"
                        >{{ item.label }}</router-link>
                        <a v-else :href="item.href" target="_blank" rel="noopener" @click="open = false">{{ item.label }}</a>
                    </li>
                    <li v-if="!installed" class="nav__install" :style="{ '--menu-index': menu.length }">
                        <MarklhorActionButton direction="down" :title="installLabel"
                            :aria-haspopup="canInstall ? undefined : 'dialog'" @click="requestInstallation">
                            {{ installLabel }}
                        </MarklhorActionButton>
                    </li>
                </ul>
                <InstallHelp v-if="!installed" ref="help" />
            </nav>
        </Transition>
    </Teleport>
</template>
