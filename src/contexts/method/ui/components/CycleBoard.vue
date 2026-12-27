<script setup>
import { cycleBoardCopy as copy } from "../../domain/interface.content";
import { stepAllowed } from "../../domain/assessment";
import { computed } from "vue";
import { useWorkshop } from "../workshop/session";
import { useDiagnosis } from "../workshop/diagnosis";
import CycleIllustration from "./CycleIllustration.vue";
defineEmits(["lesson"]);
const w = useWorkshop();
const { stage, steps, unlocked, diagnosis: score } = useDiagnosis(w);
const pauseLabel = computed(() => (w.state.paused ? copy.resume : copy.pause));
const cycle = computed(() => {
    const { s } = w;
    if (s.field) return s.won ? copy.won : copy.situation;
    return (
        copy.round +
        String(s.log.length + Number(stage.value < 2)).padStart(2, "0") +
        (w.progress() || s.done ? copy.cycleSuffix : copy.trialsSuffix)
    );
});
function disabled(i) {
    return !stepAllowed(w.s, i, !w.challengeMode || w.enough());
}
</script>
<template>
    <section class="board" :aria-label="copy.cycle">
        <div class="row">
            <small id="cycle" class="blue">{{ cycle }}</small>
            <button
                id="pause"
                :aria-label="pauseLabel"
                :title="pauseLabel"
                @click="w.state.paused = !w.state.paused"
            >
                {{ w.state.paused ? "▶" : "Ⅱ" }}
            </button>
        </div>
        <div class="dial">
            <CycleIllustration />
            <div id="steps">
                <button
                    v-for="([code, label], i) in steps"
                    :key="i"
                    class="step"
                    :title="label"
                    :data-step="i"
                    :aria-current="stage === i ? 'step' : 'false'"
                    :disabled="disabled(i)"
                    @click="w.choose({ step: i })"
                >
                    <b>0{{ i + 1 }}{{ code.startsWith("0") ? "" : " · " + code.toUpperCase() }}</b>
                    {{ label }}
                </button>
            </div>
        </div>
        <div class="metrics">
            <div v-for="i in [0, 2]" :key="i">
                <small>{{ w.d.metrics[i] }}</small>
                <strong>{{ w.d.metrics[i + 1] }}</strong>
            </div>
            <div>
                <small>{{ score.title }}</small>
                <strong id="score" :class="score.failed ? 'blue' : 'good'">
                    {{ score.passed }} / {{ score.statuses.length }}
                </strong>
            </div>
        </div>
        <div class="explanation">
            <div id="dots" aria-hidden="true">
                <span
                    v-for="(ok, i) in score.statuses"
                    :key="i"
                    :class="ok ? 'pass' : 'miss'"
                    :title="copy.trial + (i + 1) + (ok ? copy.pass : copy.fail)"
                >
                    {{ ok ? "✓" : "×" }}
                </span>
            </div>
            <p id="meaning" aria-live="polite">
                <b>{{ score.passed }} {{ copy.passed }} {{ score.failed }} {{ copy.anomalies }}</b>
                {{ score.summary }}
            </p>
            <div>
                <button id="overview" aria-haspopup="dialog" @click="$emit('lesson', 'start')">
                    {{ copy.diagnosis }}
                </button>
                <button
                    id="explain"
                    aria-haspopup="dialog"
                    :disabled="!unlocked"
                    @click="$emit('lesson', 'simple')"
                >
                    {{ unlocked ? copy.review : copy.locked }}
                </button>
            </div>
        </div>
        <div class="campaign" id="campaign" aria-live="polite">
            <div>
                <small>{{ copy.mission }} {{ w.index + 1 }} / {{ w.labs.length }}</small>
                <strong>{{ w.missions[w.index].badge }}</strong>
            </div>
            <div class="tokens">
                <button
                    v-for="(m, i) in w.missions"
                    :key="m.badge"
                    :data-lab="i"
                    :title="m.badge + (w.saved[i].won ? copy.acquired : copy.pending)"
                    :aria-label="m.badge"
                    :class="{ earned: w.saved[i].won }"
                    :aria-current="i === w.index"
                    @click="w.select(i)"
                >
                    {{ w.saved[i].won ? "✓" : "0" + (i + 1) }}
                </button>
            </div>
            <div>
                <strong>{{ w.progress() }} / {{ w.labs.length }}</strong>
                <small>{{ copy.badges }}</small>
            </div>
        </div>
        <p id="goal">{{ score.goal }}</p>
    </section>
</template>
