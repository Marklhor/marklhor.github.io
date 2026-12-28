<script setup>
import { CHECK_IDS } from "../domain/audit-policy";
import { qualityFields } from "../domain/quality-copy";
import { page } from "../domain/page.content";
const props = defineProps({ field: {type:String, required:true}, label:String, id:String, numeric:Boolean });
const value = defineModel({type:String,default:""});
</script>
<template>
    <label class="entry">
        <span>{{ CHECK_IDS[field] }} · {{ label ?? qualityFields[field][0] }}</span>
        <input v-if="label" :id="id || field" v-model.trim="value" :inputmode="numeric?'numeric':'text'"
            :maxlength="numeric?6:64" autocomplete="off" />
        <template v-else>
            <select :id="'qc-'+field" v-model="value">
                <option value="">{{ page.choose }}</option>
                <option v-for="(text,key) in qualityFields[field][1]" :key="key" :value="key">{{ text }}</option>
            </select>
            <span class="quality-answer" aria-live="polite">{{ qualityFields[field][1][value] }}</span>
        </template>
    </label>
</template>