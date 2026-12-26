<template>
    <h2 class="about__section-title" tabindex="-1">
        <span class="about__section-label"><slot /></span>
        <slot name="period" />
    </h2>
</template>

<style scoped>
.about__section-title {
    scroll-margin-top: calc(var(--header-height) + 1rem);
}

.about__section-title:focus {
    outline: none;
}

.about__section-title:focus-visible:not([data-initial-focus]) .about__section-label {
    text-decoration: underline solid var(--color-accent) 2px;
    text-underline-offset: 0.18em;
}
</style>
