<script setup>
import { methodWorkshopCopy as copy } from "../../domain/interface.content";
import { onMounted, ref } from "vue";
import { useTheme } from "../../../../core/ui";
import { provideWorkshop } from "../workshop/session";
import CycleBoard from "./CycleBoard.vue";
import ExercisePanel from "./ExercisePanel.vue";
import WorkshopHelp from "./WorkshopHelp.vue";
import SkillCube from "./SkillCube.vue";
import "../workshop/styles.css";

const props = defineProps({ demo: Boolean });
const emit = defineEmits(["restart"]);
const host = ref(null);
const { theme } = useTheme();
const help = ref(null),
    cube = ref(null);
const w = provideWorkshop(host, {
    demo: props.demo,
    restart: () => emit("restart"),
    openCube: (animate) => cube.value.open(animate),
    openBook: () => cube.value.openBook(),
});
onMounted(() => {
    if (props.demo) w.openCube(true);
});
</script>

<template>
    <section ref="host" class="method-host" :aria-label="copy.title" :data-theme="theme">
        <div class="workshop" :class="{ paused: w.state.paused }">
            <WorkshopHelp ref="help" />
            <SkillCube ref="cube" />
            <div class="wrap">
                <p v-if="demo" role="status">
                    {{ copy.demoNotice }}
                    <a href="#/ma-methode">{{ copy.exitDemo }}</a>
                </p>
                <p v-else-if="w.recovery.value" role="alert">{{ w.recovery.value }}</p>
                <header data-keep-whole>
                    <h2>{{ copy.title }}</h2>
                    <button
                        v-if="w.hasActivity()"
                        id="cubeBtn"
                        :title="copy.explore"
                        aria-haspopup="dialog"
                        @click="w.openCube(false)"
                    >
                        {{ copy.cube }} {{ w.progress() }}/{{ w.labs.length }}
                    </button>
                    <button class="ghost" id="reset" :title="copy.resetHint" @click="w.reset">
                        <span>↺</span>
                        {{ copy.reset }}
                    </button>
                </header>
                <div class="top" data-keep-rows>
                    <div>
                        <p>{{ copy.invitation }}</p>
                    </div>
                    <div class="modeArea">
                        <div id="modes" role="group" :aria-label="copy.mode">
                            <button
                                data-mode="discover"
                                :aria-pressed="!w.challengeMode"
                                @click="w.state.challengeMode = false"
                            >
                                {{ copy.discover }}
                            </button>
                            <button
                                data-mode="challenge"
                                :aria-pressed="w.challengeMode"
                                @click="w.state.challengeMode = true"
                            >
                                {{ copy.challenge }}
                            </button>
                        </div>
                        <p id="modeCopy">
                            {{ w.challengeMode ? copy.challengeNotice : copy.discoverNotice }}
                        </p>
                    </div>
                </div>
                <nav data-keep-rows id="cases" :aria-label="copy.choose">
                    <button
                        v-for="(lab, i) in w.labs"
                        :key="lab.label"
                        class="case"
                        :class="{ earned: w.saved[i].won }"
                        :data-lab="i"
                        :title="lab.title"
                        :aria-pressed="i === w.index"
                        @click="w.select(i)"
                    >
                        <span class="num">0{{ i + 1 }}</span>
                        {{ lab.label }}
                    </button>
                </nav>
                <div data-keep-rows class="workspace">
                    <CycleBoard @lesson="help.openLesson($event)" />
                    <ExercisePanel
                        :key="w.$mode() + w.index"
                        @lesson="help.openLesson($event)"
                        @words="help.openWords()"
                    />
                </div>
                <footer class="foot">
                    <span>
                        <b>{{ copy.footerTitle }}</b>
                          {{ copy.fiction }}
                    </span>
                    <span v-if="!demo">{{ copy.remember }}</span>
                </footer>
            </div>
        </div>
    </section>
</template>
