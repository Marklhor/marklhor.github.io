<script setup>
import SiteIdentity from "./SiteIdentity.vue";

import SiteMenu from "./SiteMenu.vue";

import { site } from "../../domain";

defineEmits(["menu-open"]);

/* Header partagé (kernel). Props :
   - bare : page d'accueil -> header transparent, seul le burger flotte ;
   - showIdentity : page à propos -> identité animée dans la nav.
   Le menu + son burger sont gérés par SiteMenu (téléportés au body). */
defineProps({
    bare: { type: Boolean, default: false },
    showIdentity: { type: Boolean, default: false },
});
</script>

<template>
    <header class="site-header" :class="{ 'site-header--bare': bare }">
        <nav class="nav" aria-label="Navigation principale">
            <SiteIdentity v-if="showIdentity" as="router-link" class="nav__identity">
                <template #subtitle>
                    <!-- Header : toujours la ligne compacte du domaine (ex. « DEV INDUS IA RQTH ») sous le nom -->
                    <span class="identity__line nav__short"><span class="identity__role">{{ site.identity.header.role }}</span> <span class="tag tag--rqth">{{ site.identity.header.tag }}</span></span>
                </template>
            </SiteIdentity>

            <SiteMenu @open="$emit('menu-open')" />
        </nav>
    </header>
</template>
