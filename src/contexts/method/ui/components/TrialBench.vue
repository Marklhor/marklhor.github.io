<script setup>
import { Workshop, trialControls, trialDefaults } from "../../domain/rules";
import { trialBenchCopy as copy } from "../../domain/interface.content";
import { computed, reactive, ref } from "vue";
import { useWorkshop } from "../workshop/session";
import { flow } from "../workshop/observation";
const w = useWorkshop();
const device = ref("PC-17");
const probe = ref(0);
const measure = ref("20,1");
const views = copy.views;
const controls = trialControls;
const values = reactive({ ...trialDefaults });
const Flow = () => flow(w.routeFor, w.s.m, device.value, views[w.s.view7 ?? 0]);
const comparisons = computed(() =>
    views.map((view) => {
        const read = (m) => w.readDevice(m, device.value, view);
        return { view, initial: read(-1), current: read(w.s.m), pass: read(1) === read(w.s.m) };
    }),
);
const trial = computed(() => {
    if (w.index === Workshop.supplier) {
        const [verdict, trace] = w.qualify(w.s.m, values.sec, values.swap * 60, values.scrap);
        return trace + copy.decision + verdict + ".";
    }
    const args =
        w.index === Workshop.measurement ? [measure.value, probe.value] : w.d.tests[probe.value].slice(2);
    const [after, trace] = w.d.run(w.s.m, ...args);
    return copy.before + w.d.run(-1, ...args)[0] + copy.prototype + after + ". " + trace;
});
</script>
<template>
    <section class="bench">
        <template v-if="w.index === Workshop.development">
            <small>{{ copy.compare }}</small>
            <div>
                <select id="device" v-model="device" :aria-label="copy.device">
                    <option v-for="x in w.devices" :key="x.id" :value="x.id">
                        {{ x.id }} · {{ x.state }}
                    </option>
                </select>
            </div>
            <div id="viewTest">
                <div v-for="r in comparisons" :key="r.view" class="result">
                    <b>{{ r.view }}</b>
                    <span>{{ r.initial }} →</span>
                    <strong :class="r.pass ? 'good' : 'orange'">
                        {{ r.current }} {{ r.pass ? "✓" : "×" }}
                    </strong>
                </div>
            </div>
            <p class="hint">{{ copy.legend }}</p>
            <div class="work">
                <small>{{ copy.trace }}</small>
                <div class="switch7">
                    <button
                        v-for="(label, i) in copy.devices"
                        :key="label"
                        :data-path="i"
                        @click="w.choose({ path: i })"
                        :aria-pressed="(w.s.view7 ?? 0) === i"
                    >
                        {{ label }}
                    </button>
                </div>
                <div class="route7" aria-live="polite"><Flow /></div>
            </div>
        </template>
        <template v-else>
            <template v-if="w.index === Workshop.supplier">
                <small>{{ copy.simulate }}</small>
                <div class="sim">
                    <label v-for="[id, label, min, max] in controls" :key="id">
                        {{ label }}
                        <b :id="id + 'Val'">{{ values[id] }}</b>
                        <input v-model.number="values[id]" :id="id" type="range" :min="min" :max="max" />
                    </label>
                </div>
            </template>
            <template v-else>
                <small>{{ copy.trial }}</small>
                <div>
                    <template v-if="w.index === Workshop.measurement">
                        <input
                            v-model="measure"
                            id="measure"
                            maxlength="12"
                            inputmode="decimal"
                            :aria-label="copy.measurement"
                        />
                        <select v-model.number="probe" id="probe" :aria-label="copy.channel">
                            <option value="0">{{ copy.keyboard }}</option>
                            <option value="1">{{ copy.importFile }}</option>
                        </select>
                    </template>
                    <select v-else v-model="probe" id="probe" :aria-label="copy.situation">
                        <option v-for="([name], i) in w.d.tests.slice(0, 6)" :key="i" :value="i">
                            {{ name }}
                        </option>
                    </select>
                </div>
            </template>
            <output id="trial" aria-live="polite">{{ trial }}</output>
            <p v-if="w.index === Workshop.supplier" class="hint">{{ copy.limits }}</p>
        </template>
    </section>
</template>
