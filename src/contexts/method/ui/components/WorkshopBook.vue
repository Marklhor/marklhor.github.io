<script setup>
import { normalizeFirstName } from "../../domain/notebook";
import { workshopBookCopy as copy } from "../../domain/interface.content";
import { formLimits } from "../../domain/rules";
import { ref } from "vue";
import { useWorkshop } from "../workshop/session";
const w = useWorkshop();
const name = ref(""),
    status = ref(copy.ready);
const download = ref(null);
function exportBook() {
    if (!w.allBadges()) return;
    const firstName = normalizeFirstName(name.value);
    if (firstName === null) {
        status.value = copy.unsupported;
        return;
    }
    const url = URL.createObjectURL(w.notebook(firstName));
    download.value.href = url;
    download.value.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.value = copy.generated;
}
</script>
<template>
    <section id="book9">
        <div class="columns8">
            <div class="cover9">
                <small>{{ copy.reference }}</small>
                <h2>{{ copy.title }}</h2>
                <svg width="140" viewBox="0 0 160 148">
                    <circle cx="80" cy="74" r="72" stroke="#88ceff" fill="none" stroke-dasharray="3 6" />
                    <path d="M80 14L132 44L80 74L28 44Z" fill="#ff9844" />
                    <path d="M28 44L80 74V134L28 104Z" fill="#e87609" />
                    <path d="M132 44L80 74V134L132 104Z" fill="#73ceff" />
                </svg>
                <b id="owner9">{{ name.trim() || copy.anonymous }}</b>
            </div>
            <div>
                <small>{{ copy.format }}</small>
                <h2>{{ copy.journey }}</h2>
                <p id="stats9">{{ w.totals().runs }} {{ copy.simulations }} {{ w.$mode() }}.</p>
                <div id="summary10">
                    {{
                        w.qualified(w.currentMission())
                            ? copy.plan +
                              w.countCompletedActions(w.currentMission()) +
                              "/" +
                              w.duties.length +
                              copy.closed
                            : copy.pending
                    }}
                </div>
                <p>{{ copy.description }}</p>
                <label>
                    {{ copy.firstName }}
                    <input
                        id="name8"
                        v-model="name"
                        :maxlength="formLimits.firstName"
                        autocomplete="off"
                        :placeholder="copy.placeholder"
                    />
                </label>
                <button class="primary" id="pdf8" @click="exportBook">{{ copy.download }}</button>
                <p id="exportStatus" role="status">{{ status }}</p>
                <a href="#/github" target="_blank" rel="noopener noreferrer">{{ copy.projects }}</a>
            </div>
        </div>
        <a
            hidden
            ref="download"
            :download="'Mon-carnet-Marklhor-' + (w.challengeMode ? 'defi' : 'decouverte') + '.pdf'"
        ></a>
    </section>
</template>
