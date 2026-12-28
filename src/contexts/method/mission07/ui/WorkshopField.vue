<script setup>
import { controls } from "../domain/screen.content";

defineProps({
    name: { type: String, required: true },
    title: { type: String, required: true },
    options: Array,
    placeholder: String,
    value: [String, Number]
});
</script>

<template>
    <label class="entry">{{ title }}<select v-if="options" :name="name" :value="value ?? ''">
        <option value="">{{ controls.choose }}</option>
        <option v-for="(option, index) in options" :key="index" :value="index">{{ option }}</option>
    </select>
    <input v-else type="text" :name="name" :placeholder="placeholder" :value="value ?? ''" inputmode="decimal" maxlength="14"></label>
</template>
