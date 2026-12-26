<script setup>
defineProps({
    label: { type: String, required: true },
    name: { type: String, required: true },
    expanded: { type: Boolean, required: true },
    targetId: { type: String, required: true },
});
</script>

<template>
    <button
        type="button"
        class="about__reco-toggle"
        :aria-expanded="expanded"
        :aria-controls="targetId"
        :aria-label="label + ' — ' + name"
        :title="label + ' — ' + name"
    >
        {{ label }}
    </button>
</template>
