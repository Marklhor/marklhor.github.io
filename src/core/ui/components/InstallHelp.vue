<script setup>
import { ref, useId } from "vue";
import { installation as copy, suggestedGuide } from "../../domain/installGuide";
import MarklhorActionButton from "./MarklhorActionButton.vue";

const dialog = ref(null);
const titleId = useId();
const guide = ref(suggestedGuide(navigator));
const address = new URL(import.meta.env.BASE_URL, window.location.origin).href;
const feedback = ref("");

function show() {
    feedback.value = "";
    dialog.value.showModal();
    dialog.value.scrollTop = 0;
}

async function copyAddress() {
    try {
        await navigator.clipboard.writeText(address);
        feedback.value = copy.copied;
    } catch {
        feedback.value = copy.manual;
    }
}

defineExpose({ show });
</script>

<template>
    <dialog ref="dialog" class="install-help" :aria-labelledby="titleId" @keydown.esc.stop>
        <header>
            <h2 :id="titleId">{{ copy.title }}</h2>
            <button type="button" :title="copy.close" :aria-label="copy.close" autofocus @click="dialog.close()">×</button>
        </header>
        <label>{{ copy.browser }}
            <select v-model="guide">
                <option v-for="(item, key) in copy.guides" :key="key" :value="key">{{ item.label }}</option>
            </select>
        </label>
        <ol>
            <li v-for="step in copy.guides[guide].steps" :key="step">{{ step }}</li>
        </ol>
        <div class="address">
            <span>{{ address }}</span>
            <MarklhorActionButton :title="copy.copy" @click="copyAddress">{{ copy.copy }}</MarklhorActionButton>
        </div>
        <p role="status">{{ feedback }}</p>
        <p>{{ copy.online }}</p>
    </dialog>
</template>

<style scoped>
.install-help {
    width: min(34rem, 94vw);
    max-height: 90dvh;
    padding: clamp(.9rem, 4vw, 1.5rem);
    padding-top: 0;
    scroll-padding-top: 5rem;
    border: 1px solid var(--color-border);
    border-radius: var(--radius);
    background: var(--color-surface);
    color: var(--color-text);
    font: 1rem/1.5 var(--font-body);
    overflow-wrap: anywhere;
    overscroll-behavior: contain;
}
.install-help::backdrop { background: rgb(0 0 0 / 65%); }
header, .address { display: flex; align-items: center; justify-content: space-between; gap: .6rem; }
header {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--color-surface);
    padding-block: .6rem;
}
h2 { color: var(--color-accent-2); font: 700 1.35rem/1.2 var(--font-body); }
header button { flex: 0 0 44px; height: 44px; border: 1px solid var(--color-border); border-radius: 50%; font-size: 1.6rem; }
select { display: block; width: 100%; margin-top: .35rem; padding: .6rem; font: inherit; color: inherit;
    background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-sm); }
ol { list-style: decimal; padding-inline-start: 1.5rem; margin-block: 1rem; }
li + li { margin-top: .65rem; }
li::marker { color: var(--color-accent); font-weight: 700; }
.address { flex-wrap: wrap; }
.address span { user-select: all; font-weight: 600; }
p { color: var(--color-muted); font-size: .9rem; margin-top: .7rem; }
[role="status"]:empty { margin: 0; }
</style>
