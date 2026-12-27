<script setup>
import { exercisePanelCopy as copy } from "../../domain/interface.content";
import { formLimits, defaultDraft, Workshop, cycle } from "../../domain/rules";
import { computed } from "vue";
import { useWorkshop } from "../workshop/session";
import { useDiagnosis } from "../workshop/diagnosis";
import { renderExercise } from "../workshop/exercise";
defineEmits(["lesson", "words"]);
const w = useWorkshop();
const { stage, steps, unlocked, diagnosis } = useDiagnosis(w);
const s = computed(() => w.s);
const Content = () => renderExercise(w);
const heading = computed(() => {
    const { s, d, index, missions } = w;
    const n = stage.value;
    return s.journal
        ? copy.journal
        : s.won
          ? copy.balance
          : s.field
            ? [
                  missions[index].title,
                  index === Workshop.supplier ? copy.lots : copy.prototype,
                  copy.regression,
                  index === Workshop.supplier ? copy.report : copy.interface,
              ][n]
            : [
                  d.title,
                  index === Workshop.supplier ? copy.reception : copy.idea,
                  copy.check,
                  s.done ? copy.field : copy.decide,
              ][n];
});
const draft = computed({
    get: () => s.value.draft ?? defaultDraft,
    set: (value) => (s.value.draft = value),
});
const replay = computed(() => w.replayDraft(s.value.trial, "Mobile", draft.value));
const hintCount = computed(() => w.teaching[w.index].tips.length);
function hint() {
    w.markHelp();
    s.value.stageHint = (s.value.stageHint % hintCount.value) + 1;
    w.focus("#hintText", true);
}
</script>
<template>
    <section class="panel" id="panel" tabindex="-1" aria-labelledby="heading">
        <div class="row">
            <span class="kicker">
                0{{ stage + 1 }} / 04 · {{ steps[stage].filter((x) => !x.startsWith("0")).join(" · ") }}
            </span>
            <span class="track"><i v-for="(_, i) in steps" :key="i" :class="{ on: i <= stage }"></i></span>
        </div>
        <h2 id="heading">{{ heading }}</h2>
        <div class="tools6">
            <button id="lexicon" aria-haspopup="dialog" @click="$emit('words')">{{ copy.glossary }}</button>
            <button id="helpBtn" :disabled="s.won" @click="hint">
                {{
                    s.won
                        ? copy.won
                        : s.stageHint === hintCount
                          ? copy.reread
                          : copy.hint + (s.stageHint + 1) + "/" + hintCount
                }}
            </button>
        </div>
        <p v-if="s.stageHint" id="hintText" role="status">{{ w.teaching[w.index].tips[s.stageHint - 1] }}</p>
        <div class="compact7">
            <span>{{ diagnosis.title }} · {{ diagnosis.passed }} / {{ diagnosis.statuses.length }}</span>
            <button :disabled="!unlocked" @click="$emit('lesson', 'simple')">
                {{ unlocked ? copy.review : copy.locked }}
            </button>
        </div>
        <div class="body">
            <template v-if="w.index === Workshop.development && s.field && !s.won && !s.journal">
                <label v-if="stage < 2" class="draft8">
                    {{ copy.draftTitle }}
                    <textarea
                        v-model="draft"
                        id="draft8"
                        :maxlength="formLimits.draft"
                        rows="2"
                        :placeholder="copy.placeholder"
                    ></textarea>
                    <small>{{ copy.draftNotice }}</small>
                </label>
                <section v-if="stage === cycle.check" class="work">
                    <small>{{ copy.afterRefusal }}</small>
                    <p>
                        {{ copy.device }}
                        <br />
                        {{ copy.description }} {{ replay.text }} »
                        <br />
                        {{ copy.updatedList }} {{ replay.list.join(", ") }}
                    </p>
                </section>
            </template>
            <Content :key="s.field + '-' + stage" />
            <template v-if="w.index === Workshop.development && !s.field && !stage">
                <details class="evidence origin7">
                    <summary>{{ copy.origin }}</summary>
                    <p>{{ copy.originStory }}</p>
                </details>
            </template>
        </div>
    </section>
</template>
