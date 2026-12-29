<script setup>
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ReportLink, vFirstScreen } from "../../../../core/ui";
import { catalogue, filterRepositories, githubAccounts, githubDomains, githubPage as copy } from "../../domain/github.content.js";

const route = useRoute();
const router = useRouter();
const domain = ref("all");
const account = ref("all");
const search = ref("");
const includeForks = ref(false);
const limit = ref(12);
const project = computed(() => catalogue.find(repo => repo.id === route.query.projet)?.id ?? "");
const candidates = computed(() => filterRepositories(catalogue, {
    account: account.value, search: search.value,
    includeForks: includeForks.value, project: project.value,
}));
const availableDomains = computed(() => {
    const ids = new Set(candidates.value.map(repo => repo.domain));
    return githubDomains.filter(item => ids.has(item.id));
});
watch(availableDomains, items => {
    if (!items.some(item => item.id === domain.value)) domain.value = "all";
});
const filtered = computed(() => project.value || domain.value === "all"
    ? candidates.value : candidates.value.filter(repo => repo.domain === domain.value));
const visible = computed(() => filtered.value.slice(0, limit.value));
const hasFilters = computed(() => domain.value !== "all" || account.value !== "all" || search.value.trim() || includeForks.value);

watch([domain, account, search, includeForks, project], () => { limit.value = 12; });

function resetFilters() {
    domain.value = "all";
    account.value = "all";
    search.value = "";
    includeForks.value = false;
    if (project.value) router.replace({ path: "/github" });
}

function domainLabel(id) {
    return githubDomains.find((item) => item.id === id)?.label;
}
</script>

<template>
    <article v-first-screen class="github-page" aria-labelledby="github-title">
        <header class="github-page__header">
            <h1 id="github-title">{{ copy.title }}</h1>
            <p data-keep-whole>{{ copy.introduction }}</p>
        </header>

        <nav data-keep-whole class="github-page__spaces" :aria-label="copy.accountLabel">
            <a v-for="space in githubAccounts" :key="space.id" :href="space.url"
                target="_blank" rel="noopener noreferrer" :aria-label="copy.profileAction + ' ' + space.label + ' · ' + copy.externalLabel">
                {{ space.label }} <span aria-hidden="true">↗</span>
            </a>
        </nav>

        <section v-if="project" data-keep-whole class="github-page__selection">
            <p>{{ copy.selectedLabel }} · {{ project }}</p>
            <button type="button" class="github-page__control" @click="resetFilters" :title="copy.clearSelection">{{ copy.clearSelection }}</button>
        </section>
        <section v-else data-keep-whole class="github-page__filters">
            <fieldset v-if="availableDomains.length">
                <legend>{{ copy.domainLabel }}</legend>
                <div class="github-page__domains">
                    <button type="button" class="github-page__control" :aria-pressed="domain === 'all'" :title="copy.allDomains" @click="domain = 'all'">
                        {{ copy.allDomains }}
                    </button>
                    <button v-for="item in availableDomains" :key="item.id" type="button" class="github-page__control"
                        :aria-pressed="domain === item.id" :title="'Filtrer par domaine · ' + item.label" @click="domain = item.id">
                        {{ item.label }}
                    </button>
                </div>
            </fieldset>
            <div class="github-page__fields">
                <label>
                    {{ copy.accountLabel }}
                    <select v-model="account">
                        <option value="all">{{ copy.allAccounts }}</option>
                        <option v-for="space in githubAccounts" :key="space.id" :value="space.id">{{ space.label }}</option>
                    </select>
                </label>
                <label>
                    {{ copy.searchLabel }}
                    <input v-model="search" type="search" :placeholder="copy.searchPlaceholder">
                </label>
            </div>
            <div class="github-page__options">
                <label class="github-page__checkbox"><input v-model="includeForks" type="checkbox"> {{ copy.forksLabel }}</label>
                <button v-if="hasFilters" type="button" class="github-page__reset" :title="copy.clearAction" @click="resetFilters">{{ copy.clearAction }}</button>
            </div>
        </section>

        <p data-keep-whole class="github-page__count" role="status">{{ copy.resultLabel }} · {{ filtered.length }}</p>
        <div v-if="visible.length" data-keep-rows class="github-page__grid">
            <article v-for="repo in visible" :key="repo.id" class="github-page__card">
                <div class="github-page__tags">
                    <span>{{ domainLabel(repo.domain) }}</span>
                    <span v-if="repo.owner">{{ repo.owner }}</span>
                    <span v-if="repo.fork">{{ copy.forkBadge }}</span>
                    <span v-if="repo.archived">{{ copy.archivedBadge }}</span>
                </div>
                <h2>{{ repo.title }}</h2>
                <p v-if="repo.description">{{ repo.description }}</p>
                <p v-if="repo.branch" class="github-page__branch">{{ copy.branchLabel }} · {{ repo.branch }}</p>
                <div v-if="repo.report || repo.url || repo.demos" class="github-page__actions">
                    <RouterLink v-for="demo in repo.demos" :key="demo.to" :to="demo.to"
                        class="github-page__action" :title="demo.label">{{ demo.label }}</RouterLink>
                    <a v-if="repo.url" class="github-page__action github-page__action--primary" :href="repo.url" :title="copy.repositoryAction + ' · ' + repo.title" target="_blank" rel="noopener noreferrer"
                        :aria-label="copy.repositoryAction + ' · ' + repo.title + ' · ' + copy.externalLabel">
                        {{ copy.repositoryAction }} <span aria-hidden="true">↗</span>
                    </a>
                    <a v-if="repo.zipUrl" class="github-page__action" :href="repo.zipUrl" :title="copy.zipAction + ' · ' + repo.title" download>{{ copy.zipAction }}</a>
                    <a v-if="repo.siteUrl" class="github-page__action" :href="repo.siteUrl" :title="copy.siteAction + ' · ' + repo.title" target="_blank" rel="noopener noreferrer"
                        :aria-label="copy.siteAction + ' · ' + repo.title + ' · ' + copy.externalLabel">{{ copy.siteAction }}</a>
                    <div v-if="repo.report" class="github-page__report">
                        <ReportLink :report="repo.report" />
                    </div>
                </div>
            </article>
        </div>
        <p v-else class="github-page__empty">{{ copy.empty }}</p>
        <button v-if="visible.length < filtered.length" type="button" class="github-page__more" :title="copy.moreAction" @click="limit += 12">
            {{ copy.moreAction }}
        </button>
        <p v-if="visible.some(item => item.zipUrl)" class="github-page__note">{{ copy.zipNote }} {{ copy.snapshotNote }}</p>
    </article>
</template>

<style scoped>
.github-page {
    width: min(100% - 2rem, 68rem);
    margin-inline: auto;
    padding-block: clamp(1.5rem, 5vw, 4rem);
    color: var(--color-text);
    font: 400 1rem/1.55 var(--font-body);
}
.github-page__header { max-width: 46rem; }
.github-page__header h1 {
    margin: 0;
    font: 400 clamp(1.8rem, 5vw, 3.4rem)/1.2 var(--font-display);
    overflow-wrap: anywhere;
}
.github-page__header h1::after {
    content: "";
    display: block;
    width: 5rem;
    height: 2px;
    margin-top: 0.75rem;
    background: linear-gradient(90deg, var(--color-accent), var(--color-accent-2));
}
.github-page__header p { color: var(--color-muted); }
.github-page__spaces, .github-page__domains, .github-page__options, .github-page__tags, .github-page__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
}
.github-page__spaces { margin-block: 1rem 1.5rem; gap: 0.5rem 1rem; }
.github-page__spaces a { color: var(--color-accent-2); text-underline-offset: 0.2em; }
.github-page__filters, .github-page__selection {
    padding: clamp(0.85rem, 2vw, 1.25rem);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 0.9rem;
}
.github-page__filters fieldset { border: 0; margin: 0; padding: 0; min-width: 0; }
.github-page__filters legend, .github-page__fields label { font-weight: 600; }
.github-page__filters legend { margin-bottom: 0.5rem; }
.github-page__control, .github-page__action, .github-page__more, .github-page__reset {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    min-height: 2.4rem;
    padding: 0.35rem 0.75rem;
    border: 1px solid var(--color-border);
    border-radius: 0.6rem;
    color: var(--color-text);
    background: transparent;
    font: inherit;
    font-size: 0.9rem;
    text-decoration: none;
    cursor: pointer;
}
.github-page__control { border-radius: 2rem; }
.github-page__control[aria-pressed="true"], .github-page__action--primary {
    color: var(--color-accent);
    border-color: var(--color-accent);
}
.github-page__fields {
    display: grid;
    gap: 0.75rem;
    margin-top: 1rem;
}
.github-page__fields label { display: grid; gap: 0.3rem; min-width: 0; }
.github-page__fields input, .github-page__fields select {
    width: 100%;
    min-height: 2.75rem;
    padding: 0.4rem 0.65rem;
    border: 1px solid var(--color-border);
    border-radius: 0.55rem;
    color: var(--color-text);
    background: var(--color-footer);
    font: inherit;
    font-size: 1rem;
}
.github-page__options { margin-top: 0.8rem; gap: 0.5rem 1rem; }
.github-page__checkbox { display: inline-flex; align-items: center; gap: 0.45rem; min-height: 2.4rem; }
.github-page__checkbox input { accent-color: var(--color-accent); }
.github-page__reset { border-color: transparent; text-decoration: underline; text-underline-offset: 0.2em; }
.github-page__selection { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; }
.github-page__selection p { margin: 0; overflow-wrap: anywhere; }
.github-page__count, .github-page__note, .github-page__branch { color: var(--color-muted); font-size: 0.875rem; }
.github-page__count { margin: 1.25rem 0 0.6rem; }
.github-page__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 0.85rem; }
.github-page__card {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
    padding: 1rem;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: 0.9rem;
}
.github-page__tags { gap: 0.3rem 0.5rem; color: var(--color-accent-2); font-size: 0.75rem; }
.github-page__tags span { border: 1px solid var(--color-border); border-radius: 1rem; padding: 0.1rem 0.5rem; }
.github-page__card h2, .github-page__card p { margin: 0; overflow-wrap: anywhere; }
.github-page__card h2 { font-size: 1.2rem; line-height: 1.3; }
.github-page__actions { margin-top: auto; padding-top: 0.4rem; }
.github-page__report {
    flex-basis: 100%;
    min-width: 0;
    display: grid;
    grid-template-columns: min(100%, 20rem);
}
.github-page__more { margin-top: 1rem; }
.github-page__note { margin-top: 1.25rem; }
.github-page__empty { padding: 1rem; border: 1px solid var(--color-border); border-radius: 0.75rem; }
.github-page :where(a, button, input, select):focus-visible { outline: 2px solid var(--color-accent-2); outline-offset: 3px; }
.github-page :where(.github-page__control, .github-page__action, .github-page__more):hover { border-color: var(--color-accent-2); }
@media (min-width: 42rem) {
    .github-page__fields { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); }
}
@media (pointer: coarse) {
    .github-page__control, .github-page__action, .github-page__more, .github-page__reset, .github-page__spaces a { min-height: 2.75rem; }
    .github-page__spaces a { display: inline-flex; align-items: center; }
}
@media (forced-colors: active) {
    .github-page__control[aria-pressed="true"] { border: 2px solid Highlight; }
}
</style>
