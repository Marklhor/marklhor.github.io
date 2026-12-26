<script>
// Persist only the home scene's playback choice across route changes.
const homePlayback = { state: "playing" };
</script>
<script setup>
import { MarklhorActionButton, SiteIdentity, vFirstScreen } from "../../../../core/ui";
import { site } from "../../../../core/domain";
import TechIconList from "../components/TechIconList.vue";
import CompetencyMark from "../components/CompetencyMark.vue";
import { pitch, techIcons } from "../../domain/home.content";
import { homePresentation } from "../../domain/home-presentation.content";
import "../home.css";
</script>

<template>
    <section v-first-screen class="home__hero">
        <article class="home__article">

            <!-- Identité et sous-titre propres à Home. -->
            <SiteIdentity as="h1" class="home__identity">
                <template #subtitle>
                    <span class="home__eyebrow">{{ homePresentation.eyebrow }}</span>
                    <!-- Réserve la hauteur responsive de l’identité initiale pour conserver la position de la scène. -->
                    <span class="home__identity-measure" aria-hidden="true">
                        <span v-for="(line, index) in site.identity.full" :key="index" class="identity__line">
                            <span v-if="line.href" class="identity__role home__primary-role">{{ line.role }}</span>
                            <span v-else-if="line.role" class="identity__role">{{ line.role }}</span>
                            <template v-if="line.rest"> {{ line.rest }}</template>
                            <span v-if="line.tag" class="tag tag--rqth">{{ line.tag }}</span>
                        </span>
                    </span>
                    <span class="home__identity-copy">
                        <span class="identity__line home__industry-line">
                            <span class="home__industry-label"><span class="identity__role home__primary-role">{{ homePresentation.industryRole }}</span>{{ " " + homePresentation.industryDetail }}</span>
                            <CompetencyMark class="home__industry-mark" />
                            <span class="home__connector-label">{{ homePresentation.connectorLabel }}</span>
                        </span>
                        <span class="identity__line">
                            <span class="identity__role">{{ homePresentation.developmentRole }}</span>{{ " " + homePresentation.developmentDetail }}
                        </span>
                        <span class="identity__line">
                            <span class="tag tag--rqth">{{ site.identity.header.tag }}</span>
                        </span>
                    </span>
                </template>
            </SiteIdentity>

            <TechIconList data-keep-whole :icons="techIcons" :preference="homePlayback" />

            <div data-keep-whole class="bubble bubble--orange home__pitch">
                <p class="home__pitch-text">{{ pitch }}</p>
                <p class="home__pitch-text home__pitch-reserve" aria-hidden="true">{{ pitch }}</p>
            </div>

            <div data-keep-whole data-control-row class="home__cta">
                <MarklhorActionButton to="/mon-parcours" :title="homePresentation.action + ' ' + homePresentation.subject">
                    {{ homePresentation.action }} <em>{{ homePresentation.subject }}</em>
                </MarklhorActionButton>
            </div>

        </article>
    </section>
</template>
