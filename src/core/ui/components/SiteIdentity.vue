<script setup>
/* Identité « Patrick Nardi / sous-titre » — le texte vient du domaine
   transverse (core/domain/site.content.js), jamais en dur ici.
   Réutilisée dans le hero (home) et dans la nav (about).
   Props :
   - `as` : élément du nom — "h1" (hero), "h2" (aside), "router-link" (nav)
   - `to` : cible du lien quand as="router-link" */

import { site } from "../../domain";

defineProps({
    as: { type: String, default: "h1" },
    to: { type: String, default: "/" },
});
</script>

<template>
    <hgroup class="identity">
        <span class="identity__name">
            <component :is="as === 'router-link' ? 'router-link' : as" :to="as === 'router-link' ? to : undefined">
                {{ site.identity.name }}
            </component>
        </span>
        <span class="identity__subtitle">
            <slot name="subtitle">
                <span v-for="(line, i) in site.identity.full" :key="i" class="identity__line">
                    <router-link v-if="line.href" :to="line.href">{{ line.role }}</router-link>
                    <span v-else-if="line.role" class="identity__role">{{ line.role }}</span>
                    <template v-if="line.rest"> {{ line.rest }}</template>
                    <span v-if="line.tag" class="tag tag--rqth">{{ line.tag }}</span>
                </span>
            </slot>
        </span>
    </hgroup>
</template>
