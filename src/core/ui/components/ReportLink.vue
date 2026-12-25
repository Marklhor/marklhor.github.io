<script setup>
defineProps({ report: { type: Object, required: true } });
</script>

<template>
    <a class="report-link" :title="report.label + ' · ' + report.title" :href="report.href" target="_blank" rel="noopener noreferrer"
        :aria-label="report.label + ' · ' + report.title + ' · nouvel onglet'">
        {{ report.label }} <span aria-hidden="true">↗</span>
    </a>
</template>

<style scoped>
.report-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.3rem;
    max-width: 100%;
    min-height: 2.4rem;
    padding: 0.35rem 0.75rem;
    border: 1px solid var(--color-accent);
    border-radius: 0.6rem;
    color: var(--color-accent);
    background: transparent;
    font: 400 0.9rem/1.55 var(--font-body);
    text-align: center;
    text-decoration: none;
    cursor: pointer;
}
.report-link:hover { border-color: var(--color-accent-2); }
.report-link:focus-visible { outline: 2px solid var(--color-accent-2); outline-offset: 3px; }
@media (max-width: 26rem) {
    .report-link { padding-inline: 0.3rem; }
}
@media (pointer: coarse) {
    .report-link { min-height: 2.75rem; }
}
</style>
